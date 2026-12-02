package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.dto.AppointmentDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final DoctorLeaveRepository doctorLeaveRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            DepartmentRepository departmentRepository,
            DoctorRepository doctorRepository,
            DoctorScheduleRepository doctorScheduleRepository,
            DoctorLeaveRepository doctorLeaveRepository,
            AuditService auditService,
            NotificationService notificationService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.doctorScheduleRepository = doctorScheduleRepository;
        this.doctorLeaveRepository = doctorLeaveRepository;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public SlotAvailabilityResponse getAvailableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));

        SlotAvailabilityResponse response = new SlotAvailabilityResponse();
        response.setDoctorId(doctorId);
        response.setDate(date);

        if (!doctor.isActive()) {
            response.setDoctorAvailable(false);
            response.setUnavailabilityReason("Doctor is currently inactive");
            response.setAvailableSlots(List.of());
            response.setBookedSlots(List.of());
            return response;
        }

        if (date.isBefore(LocalDate.now())) {
            response.setDoctorAvailable(false);
            response.setUnavailabilityReason("Cannot book appointments for past dates");
            response.setAvailableSlots(List.of());
            response.setBookedSlots(List.of());
            return response;
        }

        // Check approved leaves
        List<DoctorLeave> leaves = doctorLeaveRepository.findActiveLeavesForDoctorOnDate(doctorId, date);
        boolean onLeave = !leaves.isEmpty();
        if (onLeave) {
            response.setDoctorAvailable(false);
            response.setUnavailabilityReason("Doctor is on scheduled leave on this date");
            response.setAvailableSlots(List.of());
            response.setBookedSlots(List.of());
            return response;
        }

        // Generate slots from DoctorSchedule for this day of week (or default 09:00-17:00 if no specific schedule rows)
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        List<DoctorSchedule> schedules = doctorScheduleRepository.findByDoctorIdAndDayOfWeek(doctorId, dayOfWeek.name());

        List<String> allSlots = new ArrayList<>();
        if (schedules.isEmpty()) {
            // Default consultation slots if doctor has no explicit day-of-week schedule configured
            if (dayOfWeek != DayOfWeek.SUNDAY) {
                allSlots.addAll(generateHalfHourSlots(LocalTime.of(9, 30), LocalTime.of(13, 0)));
                allSlots.addAll(generateHalfHourSlots(LocalTime.of(16, 0), LocalTime.of(19, 0)));
            }
        } else {
            for (DoctorSchedule sched : schedules) {
                if (sched.isActive() && sched.getStartTime() != null && sched.getEndTime() != null) {
                    allSlots.addAll(generateHalfHourSlots(sched.getStartTime(), sched.getEndTime()));
                }
            }
        }

        if (allSlots.isEmpty()) {
            response.setDoctorAvailable(false);
            response.setUnavailabilityReason("Doctor has no consultation hours on " + dayOfWeek.name());
            response.setAvailableSlots(List.of());
            response.setBookedSlots(List.of());
            return response;
        }

        List<Appointment> existing = appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusNot(
                doctorId, date, "CANCELLED");
        Set<String> booked = existing.stream().map(Appointment::getTimeSlot).collect(Collectors.toSet());

        List<String> available = allSlots.stream()
                .filter(slot -> !booked.contains(slot))
                .distinct()
                .collect(Collectors.toList());

        response.setDoctorAvailable(true);
        response.setAvailableSlots(available);
        response.setBookedSlots(new ArrayList<>(booked));
        return response;
    }

    private List<String> generateHalfHourSlots(LocalTime start, LocalTime end) {
        List<String> slots = new ArrayList<>();
        LocalTime current = start;
        while (current.plusMinutes(30).compareTo(end) <= 0) {
            slots.add(current.format(TIME_FMT));
            current = current.plusMinutes(30);
        }
        return slots;
    }

    @Transactional
    public AppointmentResponse bookAppointment(BookAppointmentRequest req, Long patientUserId) {
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Department not found"));
        Doctor doctor = doctorRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));

        if (req.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Appointment date cannot be in the past");
        }

        boolean alreadyBooked = appointmentRepository.existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNot(
                doctor.getId(), req.getAppointmentDate(), req.getTimeSlot(), "CANCELLED");
        if (alreadyBooked) {
            throw new IllegalStateException("This time slot is already booked for Dr. " + doctor.getFullName());
        }

        Appointment apt = new Appointment();
        apt.setAppointmentCode("APT-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        apt.setDepartment(dept);
        apt.setDoctor(doctor);
        apt.setPatientUserId(patientUserId);
        apt.setPatientName(req.getPatientName().trim());
        apt.setPatientPhone(req.getPatientPhone().trim());
        apt.setPatientEmail(req.getPatientEmail());
        apt.setPatientAge(req.getPatientAge());
        apt.setPatientGender(req.getPatientGender());
        apt.setReasonForVisit(req.getReasonForVisit());
        apt.setAppointmentDate(req.getAppointmentDate());
        apt.setTimeSlot(req.getTimeSlot());
        apt.setStatus("CONFIRMED");

        Appointment saved = appointmentRepository.save(apt);
        auditService.logAction("PUBLIC_BOOKING", "BOOK_APPOINTMENT", "APPOINTMENT",
                "Booked " + saved.getAppointmentCode() + " with Dr. " + doctor.getFullName() + " on " + saved.getAppointmentDate() + " at " + saved.getTimeSlot(), null);
        notificationService.notifyAppointmentEvent(saved, "BOOKED");
        return toResponse(saved);
    }

    public List<AppointmentResponse> getAppointmentHistory(String phone, String code) {
        if (code != null && !code.isBlank()) {
            return appointmentRepository.findByAppointmentCode(code.trim().toUpperCase())
                    .map(a -> List.of(toResponse(a)))
                    .orElse(List.of());
        }
        if (phone != null && !phone.isBlank()) {
            return appointmentRepository.findByPatientPhoneOrderByAppointmentDateDescCreatedAtDesc(phone.trim())
                    .stream().map(this::toResponse).collect(Collectors.toList());
        }
        return List.of();
    }

    @Transactional
    public AppointmentResponse cancelAppointment(String appointmentCode) {
        Appointment apt = appointmentRepository.findByAppointmentCode(appointmentCode.trim().toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if ("CANCELLED".equals(apt.getStatus())) {
            throw new IllegalStateException("Appointment is already cancelled");
        }
        apt.setStatus("CANCELLED");
        Appointment saved = appointmentRepository.save(apt);
        auditService.logAction("PUBLIC_BOOKING", "CANCEL_APPOINTMENT", "APPOINTMENT",
                "Cancelled " + saved.getAppointmentCode(), null);
        notificationService.notifyAppointmentEvent(saved, "CANCELLED");
        return toResponse(saved);
    }

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAllByOrderByAppointmentDateDescCreatedAtDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse updateStatus(Long id, String status, String adminUsername) {
        Appointment apt = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        apt.setStatus(status.toUpperCase());
        Appointment saved = appointmentRepository.save(apt);
        auditService.logAction(adminUsername, "UPDATE_APPOINTMENT_STATUS", "APPOINTMENT",
                "Updated " + saved.getAppointmentCode() + " status to " + saved.getStatus(), null);
        notificationService.notifyAppointmentEvent(saved, saved.getStatus());
        return toResponse(saved);
    }

    private AppointmentResponse toResponse(Appointment a) {
        AppointmentResponse r = new AppointmentResponse();
        r.setId(a.getId());
        r.setAppointmentCode(a.getAppointmentCode());
        r.setDepartmentId(a.getDepartment().getId());
        r.setDepartmentName(a.getDepartment().getDisplayName());
        r.setDoctorId(a.getDoctor().getId());
        r.setDoctorName(a.getDoctor().getFullName());
        r.setDoctorSpeciality(a.getDoctor().getSpeciality());
        r.setPatientName(a.getPatientName());
        r.setPatientPhone(a.getPatientPhone());
        r.setPatientEmail(a.getPatientEmail());
        r.setPatientAge(a.getPatientAge());
        r.setPatientGender(a.getPatientGender());
        r.setReasonForVisit(a.getReasonForVisit());
        r.setAppointmentDate(a.getAppointmentDate());
        r.setTimeSlot(a.getTimeSlot());
        r.setStatus(a.getStatus());
        r.setCreatedAt(a.getCreatedAt());
        return r;
    }
}
