package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.dto.DoctorDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorLeaveRepository leaveRepository;
    private final DepartmentRepository departmentRepository;
    private final AuditService auditService;

    public DoctorService(
            DoctorRepository doctorRepository,
            DoctorScheduleRepository scheduleRepository,
            DoctorLeaveRepository leaveRepository,
            DepartmentRepository departmentRepository,
            AuditService auditService
    ) {
        this.doctorRepository = doctorRepository;
        this.scheduleRepository = scheduleRepository;
        this.leaveRepository = leaveRepository;
        this.departmentRepository = departmentRepository;
        this.auditService = auditService;
    }

    // ================= PUBLIC DIRECTORY =================
    @Transactional(readOnly = true)
    public List<DoctorResponseDto> getPublicDoctors(String speciality, String query) {
        String specFilter = (speciality != null && !speciality.isBlank() && !speciality.equalsIgnoreCase("all")) ? speciality.trim().toLowerCase() : null;
        String qFilter = (query != null && !query.isBlank()) ? query.trim().toLowerCase() : null;

        List<Doctor> activeDoctors = doctorRepository.findByActiveTrueOrderByFullNameAsc();
        return activeDoctors.stream()
                .filter(d -> {
                    if (specFilter != null && !d.getSpeciality().toLowerCase().equals(specFilter)) {
                        return false;
                    }
                    if (qFilter != null) {
                        boolean matchName = d.getFullName() != null && d.getFullName().toLowerCase().contains(qFilter);
                        boolean matchQual = d.getQualifications() != null && d.getQualifications().toLowerCase().contains(qFilter);
                        boolean matchDesc = d.getDescription() != null && d.getDescription().toLowerCase().contains(qFilter);
                        return matchName || matchQual || matchDesc;
                    }
                    return true;
                })
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<String> getPublicSpecialities() {
        return doctorRepository.findDistinctSpecialities();
    }

    @Transactional(readOnly = true)
    public DoctorResponseDto getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + id));
        return mapToDto(doctor);
    }

    // ================= ADMIN DOCTOR MANAGEMENT =================
    @Transactional(readOnly = true)
    public List<DoctorResponseDto> getAllDoctorsForAdmin() {
        return doctorRepository.findAllByOrderByFullNameAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public DoctorResponseDto createDoctor(CreateDoctorRequest req, HttpServletRequest request) {
        Doctor doctor = new Doctor();
        doctor.setFullName(req.getFullName().trim());
        doctor.setPhotographUrl(req.getPhotographUrl());
        doctor.setSpeciality(req.getSpeciality().trim());
        doctor.setQualifications(req.getQualifications().trim());
        doctor.setDescription(req.getDescription());
        doctor.setActive(req.isActive());
        doctor.setPresenceStatus(req.getPresenceStatus() != null ? req.getPresenceStatus() : PresenceStatus.NOT_CONFIRMED);
        doctor.setPresenceNotes(req.getPresenceNotes());
        doctor.setPresenceUpdatedAt(OffsetDateTime.now());

        if (req.getDepartmentId() != null) {
            departmentRepository.findById(req.getDepartmentId()).ifPresent(doctor::setDepartment);
        }

        Doctor saved = doctorRepository.save(doctor);
        auditService.logAction("CREATE_DOCTOR", "Doctor", saved.getId().toString(), "Created doctor profile: " + saved.getFullName(), request);
        return mapToDto(saved);
    }

    @Transactional
    public DoctorResponseDto updateDoctor(Long id, CreateDoctorRequest req, HttpServletRequest request) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + id));

        doctor.setFullName(req.getFullName().trim());
        doctor.setPhotographUrl(req.getPhotographUrl());
        doctor.setSpeciality(req.getSpeciality().trim());
        doctor.setQualifications(req.getQualifications().trim());
        doctor.setDescription(req.getDescription());
        doctor.setActive(req.isActive());
        if (req.getPresenceStatus() != null) {
            doctor.setPresenceStatus(req.getPresenceStatus());
            doctor.setPresenceUpdatedAt(OffsetDateTime.now());
        }
        doctor.setPresenceNotes(req.getPresenceNotes());

        if (req.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(req.getDepartmentId())
                    .orElse(null);
            doctor.setDepartment(dept);
        } else {
            doctor.setDepartment(null);
        }

        Doctor saved = doctorRepository.save(doctor);
        auditService.logAction("UPDATE_DOCTOR", "Doctor", saved.getId().toString(), "Updated doctor profile: " + saved.getFullName(), request);
        return mapToDto(saved);
    }

    @Transactional
    public DoctorResponseDto updatePresence(Long id, UpdatePresenceRequest req, HttpServletRequest request) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + id));

        // If explicitly updating presence to something other than ON_LEAVE, clear any active conflicting leaves for today
        if (req.getPresenceStatus() != PresenceStatus.ON_LEAVE) {
            LocalDate today = LocalDate.now();
            List<DoctorLeave> leavesToday = leaveRepository.findActiveLeavesForDoctorOnDate(id, today);
            for (DoctorLeave leave : leavesToday) {
                leaveRepository.delete(leave);
            }
        }

        doctor.setPresenceStatus(req.getPresenceStatus());
        doctor.setPresenceNotes(req.getNotes());
        doctor.setPresenceUpdatedAt(OffsetDateTime.now());

        Doctor saved = doctorRepository.save(doctor);
        auditService.logAction("UPDATE_DOCTOR_PRESENCE", "Doctor", saved.getId().toString(), "Updated presence to " + req.getPresenceStatus(), request);
        return mapToDto(saved);
    }

    @Transactional
    public void deactivateDoctor(Long id, HttpServletRequest request) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + id));

        // Delete associated schedules and leaves, then doctor record
        scheduleRepository.findByDoctorIdOrderByDayOfWeekAscStartTimeAsc(id).forEach(scheduleRepository::delete);
        leaveRepository.findByDoctorIdOrderByStartDateDesc(id).forEach(leaveRepository::delete);
        doctorRepository.delete(doctor);

        auditService.logAction("DELETE_DOCTOR", "Doctor", id.toString(), "Deleted doctor profile: " + doctor.getFullName(), request);
    }

    // ================= SCHEDULES & OVERLAP VALIDATION =================
    @Transactional(readOnly = true)
    public List<ScheduleDto> getDoctorSchedules(Long doctorId) {
        return scheduleRepository.findByDoctorIdOrderByDayOfWeekAscStartTimeAsc(doctorId).stream()
                .map(this::mapScheduleToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ScheduleDto addSchedule(Long doctorId, ScheduleRequest req, HttpServletRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + doctorId));

        validateScheduleTimes(req.getStartTime(), req.getEndTime());
        validateNoOverlap(doctorId, req.getDayOfWeek(), req.getStartTime(), req.getEndTime(), null);

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(req.getDayOfWeek().toUpperCase());
        schedule.setSessionName(req.getSessionName() != null ? req.getSessionName() : "General Consultation");
        schedule.setStartTime(req.getStartTime());
        schedule.setEndTime(req.getEndTime());
        schedule.setRoomOrCabin(req.getRoomOrCabin());
        schedule.setActive(req.isActive());

        DoctorSchedule saved = scheduleRepository.save(schedule);
        auditService.logAction("ADD_DOCTOR_SCHEDULE", "DoctorSchedule", saved.getId().toString(),
                "Added schedule for Dr. " + doctor.getFullName() + " on " + saved.getDayOfWeek() + " (" + saved.getStartTime() + " - " + saved.getEndTime() + ")", request);
        return mapScheduleToDto(saved);
    }

    @Transactional
    public void deleteSchedule(Long scheduleId, HttpServletRequest request) {
        DoctorSchedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new IllegalArgumentException("Schedule not found: " + scheduleId));

        Long doctorId = schedule.getDoctor().getId();
        scheduleRepository.delete(schedule);
        auditService.logAction("DELETE_DOCTOR_SCHEDULE", "DoctorSchedule", scheduleId.toString(),
                "Deleted schedule session from doctor ID " + doctorId, request);
    }

    // ================= LEAVES =================
    @Transactional
    public DoctorLeave markLeave(Long doctorId, LeaveRequest req, HttpServletRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found: " + doctorId));

        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new IllegalArgumentException("Leave end date cannot be before start date");
        }

        DoctorLeave leave = new DoctorLeave();
        leave.setDoctor(doctor);
        leave.setStartDate(req.getStartDate());
        leave.setEndDate(req.getEndDate());
        leave.setReason(req.getReason());

        DoctorLeave saved = leaveRepository.save(leave);

        // If today falls in this leave window, adjust presence status to ON_LEAVE
        LocalDate today = LocalDate.now();
        if (!today.isBefore(req.getStartDate()) && !today.isAfter(req.getEndDate())) {
            doctor.setPresenceStatus(PresenceStatus.ON_LEAVE);
            doctor.setPresenceNotes("On approved leave: " + (req.getReason() != null ? req.getReason() : ""));
            doctor.setPresenceUpdatedAt(OffsetDateTime.now());
            doctorRepository.save(doctor);
        }

        auditService.logAction("MARK_DOCTOR_LEAVE", "DoctorLeave", saved.getId().toString(),
                "Marked leave for Dr. " + doctor.getFullName() + " from " + req.getStartDate() + " to " + req.getEndDate(), request);
        return saved;
    }

    // ================= HELPER METHODS =================
    private void validateScheduleTimes(LocalTime start, LocalTime end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Start and End times are required");
        }
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("Session end time must be after start time");
        }
    }

    private void validateNoOverlap(Long doctorId, String dayOfWeek, LocalTime start, LocalTime end, Long excludeScheduleId) {
        List<DoctorSchedule> existing = scheduleRepository.findByDoctorIdAndDayOfWeek(doctorId, dayOfWeek);
        for (DoctorSchedule s : existing) {
            if (excludeScheduleId != null && s.getId().equals(excludeScheduleId)) {
                continue;
            }
            if (!s.isActive()) continue;

            // Overlap check: NOT (newEnd <= existStart OR newStart >= existEnd)
            boolean overlap = !(end.compareTo(s.getStartTime()) <= 0 || start.compareTo(s.getEndTime()) >= 0);
            if (overlap) {
                throw new IllegalArgumentException(String.format(
                        "Overlapping consultation session detected on %s: Conflicting with %s - %s (%s)",
                        dayOfWeek, s.getStartTime(), s.getEndTime(), s.getSessionName()
                ));
            }
        }
    }

    private DoctorResponseDto mapToDto(Doctor doctor) {
        DoctorResponseDto dto = new DoctorResponseDto();
        dto.setId(doctor.getId());
        dto.setFullName(doctor.getFullName());
        dto.setPhotographUrl(doctor.getPhotographUrl());
        dto.setSpeciality(doctor.getSpeciality());
        if (doctor.getDepartment() != null) {
            dto.setDepartmentId(doctor.getDepartment().getId());
            dto.setDepartmentName(doctor.getDepartment().getDisplayName());
        }
        dto.setQualifications(doctor.getQualifications());
        dto.setDescription(doctor.getDescription());
        dto.setActive(doctor.isActive());

        // Check if currently on leave today
        LocalDate today = LocalDate.now();
        List<DoctorLeave> leavesToday = leaveRepository.findActiveLeavesForDoctorOnDate(doctor.getId(), today);
        if (!leavesToday.isEmpty()) {
            dto.setPresenceStatus(PresenceStatus.ON_LEAVE);
            dto.setPresenceNotes("On leave today (" + leavesToday.get(0).getStartDate() + " to " + leavesToday.get(0).getEndDate() + ")");
        } else {
            dto.setPresenceStatus(doctor.getPresenceStatus());
            dto.setPresenceNotes(doctor.getPresenceNotes());
        }

        // Fetch schedules
        List<DoctorSchedule> schedules = scheduleRepository.findByDoctorIdAndActiveTrueOrderByStartTimeAsc(doctor.getId());
        dto.setSchedules(schedules.stream().map(this::mapScheduleToDto).collect(Collectors.toList()));

        // Consultation days summary
        Set<String> days = schedules.stream()
                .map(DoctorSchedule::getDayOfWeek)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        dto.setConsultationDays(new ArrayList<>(days));

        // Calculate next scheduled consultation
        dto.setNextScheduledConsultation(computeNextScheduledConsultation(schedules, today));

        return dto;
    }

    private ScheduleDto mapScheduleToDto(DoctorSchedule s) {
        ScheduleDto dto = new ScheduleDto();
        dto.setId(s.getId());
        dto.setDoctorId(s.getDoctor().getId());
        dto.setDayOfWeek(s.getDayOfWeek());
        dto.setSessionName(s.getSessionName());
        dto.setStartTime(s.getStartTime());
        dto.setEndTime(s.getEndTime());
        dto.setRoomOrCabin(s.getRoomOrCabin());
        dto.setActive(s.isActive());
        return dto;
    }

    private static final DateTimeFormatter TIME_12H_FORMATTER = DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);

    private String computeNextScheduledConsultation(List<DoctorSchedule> schedules, LocalDate today) {
        if (schedules == null || schedules.isEmpty()) {
            return "No scheduled sessions configured";
        }

        DayOfWeek currentDay = today.getDayOfWeek();
        LocalTime nowTime = LocalTime.now();

        // Check remaining sessions today
        for (DoctorSchedule s : schedules) {
            if (s.getDayOfWeek().equalsIgnoreCase(currentDay.name())) {
                if (s.getEndTime().isAfter(nowTime)) {
                    String formattedStart = s.getStartTime() != null ? s.getStartTime().format(TIME_12H_FORMATTER) : "";
                    String formattedEnd = s.getEndTime() != null ? s.getEndTime().format(TIME_12H_FORMATTER) : "";
                    return "Today (" + formattedStart + " - " + formattedEnd + ")";
                }
            }
        }

        // Check upcoming days of the week (next 7 days)
        for (int i = 1; i <= 7; i++) {
            DayOfWeek nextDay = currentDay.plus(i);
            for (DoctorSchedule s : schedules) {
                if (s.getDayOfWeek().equalsIgnoreCase(nextDay.name())) {
                    String dayName = nextDay.getDisplayName(TextStyle.FULL, Locale.ENGLISH);
                    String formattedStart = s.getStartTime() != null ? s.getStartTime().format(TIME_12H_FORMATTER) : "";
                    String formattedEnd = s.getEndTime() != null ? s.getEndTime().format(TIME_12H_FORMATTER) : "";
                    return dayName + " (" + formattedStart + " - " + formattedEnd + ")";
                }
            }
        }

        return "Consultation schedule available on request";
    }
}
