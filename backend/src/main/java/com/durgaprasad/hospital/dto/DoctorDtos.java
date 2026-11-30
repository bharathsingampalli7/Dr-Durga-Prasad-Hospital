package com.durgaprasad.hospital.dto;

import com.durgaprasad.hospital.entity.PresenceStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class DoctorDtos {

    public static class ScheduleDto {
        private Long id;
        private Long doctorId;
        private String dayOfWeek;
        private String sessionName;
        private LocalTime startTime;
        private LocalTime endTime;
        private String roomOrCabin;
        private boolean active;

        public ScheduleDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
        public String getDayOfWeek() { return dayOfWeek; }
        public void setDayOfWeek(String dayOfWeek) { this.dayOfWeek = dayOfWeek; }
        public String getSessionName() { return sessionName; }
        public void setSessionName(String sessionName) { this.sessionName = sessionName; }
        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
        public String getRoomOrCabin() { return roomOrCabin; }
        public void setRoomOrCabin(String roomOrCabin) { this.roomOrCabin = roomOrCabin; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class ScheduleRequest {
        @NotBlank(message = "Day of week is required")
        private String dayOfWeek;

        private String sessionName = "General Consultation";

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        private String roomOrCabin;
        private boolean active = true;

        public ScheduleRequest() {}

        public String getDayOfWeek() { return dayOfWeek; }
        public void setDayOfWeek(String dayOfWeek) { this.dayOfWeek = dayOfWeek; }
        public String getSessionName() { return sessionName; }
        public void setSessionName(String sessionName) { this.sessionName = sessionName; }
        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
        public String getRoomOrCabin() { return roomOrCabin; }
        public void setRoomOrCabin(String roomOrCabin) { this.roomOrCabin = roomOrCabin; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class LeaveRequest {
        @NotNull(message = "Start date is required")
        private LocalDate startDate;

        @NotNull(message = "End date is required")
        private LocalDate endDate;

        private String reason;

        public LeaveRequest() {}

        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class DoctorResponseDto {
        private Long id;
        private String fullName;
        private String photographUrl;
        private String speciality;
        private Long departmentId;
        private String departmentName;
        private String qualifications;
        private String description;
        private boolean active;
        private PresenceStatus presenceStatus;
        private String presenceNotes;
        private List<ScheduleDto> schedules;
        private String nextScheduledConsultation;
        private List<String> consultationDays;

        public DoctorResponseDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhotographUrl() { return photographUrl; }
        public void setPhotographUrl(String photographUrl) { this.photographUrl = photographUrl; }
        public String getSpeciality() { return speciality; }
        public void setSpeciality(String speciality) { this.speciality = speciality; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getDepartmentName() { return departmentName; }
        public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
        public String getQualifications() { return qualifications; }
        public void setQualifications(String qualifications) { this.qualifications = qualifications; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public PresenceStatus getPresenceStatus() { return presenceStatus; }
        public void setPresenceStatus(PresenceStatus presenceStatus) { this.presenceStatus = presenceStatus; }
        public String getPresenceNotes() { return presenceNotes; }
        public void setPresenceNotes(String presenceNotes) { this.presenceNotes = presenceNotes; }
        public List<ScheduleDto> getSchedules() { return schedules; }
        public void setSchedules(List<ScheduleDto> schedules) { this.schedules = schedules; }
        public String getNextScheduledConsultation() { return nextScheduledConsultation; }
        public void setNextScheduledConsultation(String nextScheduledConsultation) { this.nextScheduledConsultation = nextScheduledConsultation; }
        public List<String> getConsultationDays() { return consultationDays; }
        public void setConsultationDays(List<String> consultationDays) { this.consultationDays = consultationDays; }
    }

    public static class CreateDoctorRequest {
        @NotBlank(message = "Doctor full name is required")
        private String fullName;

        private String photographUrl;

        @NotBlank(message = "Speciality is required")
        private String speciality;

        private Long departmentId;

        @NotBlank(message = "Qualifications are required")
        private String qualifications;

        private String description;

        private boolean active = true;

        private PresenceStatus presenceStatus = PresenceStatus.NOT_CONFIRMED;

        private String presenceNotes;

        public CreateDoctorRequest() {}

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhotographUrl() { return photographUrl; }
        public void setPhotographUrl(String photographUrl) { this.photographUrl = photographUrl; }
        public String getSpeciality() { return speciality; }
        public void setSpeciality(String speciality) { this.speciality = speciality; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getQualifications() { return qualifications; }
        public void setQualifications(String qualifications) { this.qualifications = qualifications; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public PresenceStatus getPresenceStatus() { return presenceStatus; }
        public void setPresenceStatus(PresenceStatus presenceStatus) { this.presenceStatus = presenceStatus; }
        public String getPresenceNotes() { return presenceNotes; }
        public void setPresenceNotes(String presenceNotes) { this.presenceNotes = presenceNotes; }
    }

    public static class UpdatePresenceRequest {
        @NotNull(message = "Presence status is required")
        private PresenceStatus presenceStatus;

        private String notes;

        public UpdatePresenceRequest() {}

        public PresenceStatus getPresenceStatus() { return presenceStatus; }
        public void setPresenceStatus(PresenceStatus presenceStatus) { this.presenceStatus = presenceStatus; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }
}
