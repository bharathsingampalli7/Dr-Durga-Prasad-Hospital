package com.durgaprasad.hospital.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "bed_assignments")
public class BedAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bed_id", nullable = false)
    private Bed bed;

    @Column(name = "patient_identifier", nullable = false, length = 100)
    private String patientIdentifier;

    @Column(name = "patient_name", length = 150)
    private String patientName;

    @Column(name = "contact_number", length = 30)
    private String contactNumber;

    @Column(name = "assigned_by_username", length = 100)
    private String assignedByUsername;

    @Column(name = "discharged_by_username", length = 100)
    private String dischargedByUsername;

    @Column(name = "admission_timestamp", nullable = false)
    private OffsetDateTime admissionTimestamp;

    @Column(name = "discharge_timestamp")
    private OffsetDateTime dischargeTimestamp;

    @Column(nullable = false, length = 50)
    private String status = "ACTIVE"; // ACTIVE, DISCHARGED, CANCELLED

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public BedAssignment() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Bed getBed() { return bed; }
    public void setBed(Bed bed) { this.bed = bed; }

    public String getPatientIdentifier() { return patientIdentifier; }
    public void setPatientIdentifier(String patientIdentifier) { this.patientIdentifier = patientIdentifier; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getAssignedByUsername() { return assignedByUsername; }
    public void setAssignedByUsername(String assignedByUsername) { this.assignedByUsername = assignedByUsername; }

    public String getDischargedByUsername() { return dischargedByUsername; }
    public void setDischargedByUsername(String dischargedByUsername) { this.dischargedByUsername = dischargedByUsername; }

    public OffsetDateTime getAdmissionTimestamp() { return admissionTimestamp; }
    public void setAdmissionTimestamp(OffsetDateTime admissionTimestamp) { this.admissionTimestamp = admissionTimestamp; }

    public OffsetDateTime getDischargeTimestamp() { return dischargeTimestamp; }
    public void setDischargeTimestamp(OffsetDateTime dischargeTimestamp) { this.dischargeTimestamp = dischargeTimestamp; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
