package com.durgaprasad.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class MedicalRecordDtos {

    public static class PatientRegisterRequest {
        @NotBlank(message = "Username is required")
        private String username;

        @NotBlank(message = "Password is required")
        private String password;

        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Phone is required")
        private String phone;

        private String email;
        private LocalDate dateOfBirth;
        private String gender;
        private String bloodGroup;
        private String address;
        private String emergencyContact;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }

        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }

        public String getEmergencyContact() { return emergencyContact; }
        public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
    }

    public static class PatientProfileDto {
        private Long id;
        private String patientCode;
        private String fullName;
        private LocalDate dateOfBirth;
        private String gender;
        private String bloodGroup;
        private String phone;
        private String email;
        private String address;
        private String emergencyContact;
        private String allergies;
        private String chronicConditions;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getPatientCode() { return patientCode; }
        public void setPatientCode(String patientCode) { this.patientCode = patientCode; }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }

        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }

        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }

        public String getEmergencyContact() { return emergencyContact; }
        public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

        public String getAllergies() { return allergies; }
        public void setAllergies(String allergies) { this.allergies = allergies; }

        public String getChronicConditions() { return chronicConditions; }
        public void setChronicConditions(String chronicConditions) { this.chronicConditions = chronicConditions; }
    }

    public static class CreateMedicalRecordRequest {
        @NotNull(message = "Patient profile ID is required")
        private Long patientProfileId;

        private Long doctorId;

        @NotBlank(message = "Record type is required")
        private String recordType;

        @NotBlank(message = "Title is required")
        private String title;

        private String diagnosis;
        private String prescriptionDetails;
        private String doctorNotes;
        private LocalDate recordDate;

        public Long getPatientProfileId() { return patientProfileId; }
        public void setPatientProfileId(Long patientProfileId) { this.patientProfileId = patientProfileId; }

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public String getRecordType() { return recordType; }
        public void setRecordType(String recordType) { this.recordType = recordType; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDiagnosis() { return diagnosis; }
        public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }

        public String getPrescriptionDetails() { return prescriptionDetails; }
        public void setPrescriptionDetails(String prescriptionDetails) { this.prescriptionDetails = prescriptionDetails; }

        public String getDoctorNotes() { return doctorNotes; }
        public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

        public LocalDate getRecordDate() { return recordDate; }
        public void setRecordDate(LocalDate recordDate) { this.recordDate = recordDate; }
    }

    public static class MedicalDocumentDto {
        private Long id;
        private String fileName;
        private String contentType;
        private Long fileSize;
        private String uploadedBy;
        private LocalDateTime uploadedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }

        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }

        public Long getFileSize() { return fileSize; }
        public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

        public String getUploadedBy() { return uploadedBy; }
        public void setUploadedBy(String uploadedBy) { this.uploadedBy = uploadedBy; }

        public LocalDateTime getUploadedAt() { return uploadedAt; }
        public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
    }

    public static class MedicalRecordDto {
        private Long id;
        private Long patientProfileId;
        private String patientName;
        private String patientCode;
        private Long doctorId;
        private String doctorName;
        private String recordType;
        private String title;
        private String diagnosis;
        private String prescriptionDetails;
        private String doctorNotes;
        private LocalDate recordDate;
        private String createdByUsername;
        private LocalDateTime createdAt;
        private List<MedicalDocumentDto> documents;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public Long getPatientProfileId() { return patientProfileId; }
        public void setPatientProfileId(Long patientProfileId) { this.patientProfileId = patientProfileId; }

        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }

        public String getPatientCode() { return patientCode; }
        public void setPatientCode(String patientCode) { this.patientCode = patientCode; }

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

        public String getRecordType() { return recordType; }
        public void setRecordType(String recordType) { this.recordType = recordType; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDiagnosis() { return diagnosis; }
        public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }

        public String getPrescriptionDetails() { return prescriptionDetails; }
        public void setPrescriptionDetails(String prescriptionDetails) { this.prescriptionDetails = prescriptionDetails; }

        public String getDoctorNotes() { return doctorNotes; }
        public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

        public LocalDate getRecordDate() { return recordDate; }
        public void setRecordDate(LocalDate recordDate) { this.recordDate = recordDate; }

        public String getCreatedByUsername() { return createdByUsername; }
        public void setCreatedByUsername(String createdByUsername) { this.createdByUsername = createdByUsername; }

        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

        public List<MedicalDocumentDto> getDocuments() { return documents; }
        public void setDocuments(List<MedicalDocumentDto> documents) { this.documents = documents; }
    }
}
