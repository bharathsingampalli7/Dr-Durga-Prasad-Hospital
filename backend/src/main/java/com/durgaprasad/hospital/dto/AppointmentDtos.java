package com.durgaprasad.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AppointmentDtos {

    public static class BookAppointmentRequest {
        @NotNull(message = "Department is required")
        private Long departmentId;

        @NotNull(message = "Doctor is required")
        private Long doctorId;

        @NotBlank(message = "Patient name is required")
        private String patientName;

        @NotBlank(message = "Patient phone is required")
        private String patientPhone;

        private String patientEmail;
        private Integer patientAge;
        private String patientGender;
        private String reasonForVisit;

        @NotNull(message = "Appointment date is required")
        private LocalDate appointmentDate;

        @NotBlank(message = "Time slot is required")
        private String timeSlot;

        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }

        public String getPatientPhone() { return patientPhone; }
        public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }

        public Integer getPatientAge() { return patientAge; }
        public void setPatientAge(Integer patientAge) { this.patientAge = patientAge; }

        public String getPatientGender() { return patientGender; }
        public void setPatientGender(String patientGender) { this.patientGender = patientGender; }

        public String getReasonForVisit() { return reasonForVisit; }
        public void setReasonForVisit(String reasonForVisit) { this.reasonForVisit = reasonForVisit; }

        public LocalDate getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

        public String getTimeSlot() { return timeSlot; }
        public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
    }

    public static class AppointmentResponse {
        private Long id;
        private String appointmentCode;
        private Long departmentId;
        private String departmentName;
        private Long doctorId;
        private String doctorName;
        private String doctorSpeciality;
        private String patientName;
        private String patientPhone;
        private String patientEmail;
        private Integer patientAge;
        private String patientGender;
        private String reasonForVisit;
        private LocalDate appointmentDate;
        private String timeSlot;
        private String status;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getAppointmentCode() { return appointmentCode; }
        public void setAppointmentCode(String appointmentCode) { this.appointmentCode = appointmentCode; }

        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

        public String getDepartmentName() { return departmentName; }
        public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

        public String getDoctorSpeciality() { return doctorSpeciality; }
        public void setDoctorSpeciality(String doctorSpeciality) { this.doctorSpeciality = doctorSpeciality; }

        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }

        public String getPatientPhone() { return patientPhone; }
        public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }

        public Integer getPatientAge() { return patientAge; }
        public void setPatientAge(Integer patientAge) { this.patientAge = patientAge; }

        public String getPatientGender() { return patientGender; }
        public void setPatientGender(String patientGender) { this.patientGender = patientGender; }

        public String getReasonForVisit() { return reasonForVisit; }
        public void setReasonForVisit(String reasonForVisit) { this.reasonForVisit = reasonForVisit; }

        public LocalDate getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

        public String getTimeSlot() { return timeSlot; }
        public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class SlotAvailabilityResponse {
        private Long doctorId;
        private LocalDate date;
        private boolean doctorAvailable;
        private String unavailabilityReason;
        private List<String> availableSlots;
        private List<String> bookedSlots;

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }

        public boolean isDoctorAvailable() { return doctorAvailable; }
        public void setDoctorAvailable(boolean doctorAvailable) { this.doctorAvailable = doctorAvailable; }

        public String getUnavailabilityReason() { return unavailabilityReason; }
        public void setUnavailabilityReason(String unavailabilityReason) { this.unavailabilityReason = unavailabilityReason; }

        public List<String> getAvailableSlots() { return availableSlots; }
        public void setAvailableSlots(List<String> availableSlots) { this.availableSlots = availableSlots; }

        public List<String> getBookedSlots() { return bookedSlots; }
        public void setBookedSlots(List<String> bookedSlots) { this.bookedSlots = bookedSlots; }
    }

    public static class UpdateAppointmentStatusRequest {
        @NotBlank(message = "Status is required")
        private String status;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
