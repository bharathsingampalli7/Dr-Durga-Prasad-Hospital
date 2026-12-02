package com.durgaprasad.hospital.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "photograph_url", columnDefinition = "TEXT")
    private String photographUrl;

    @Column(nullable = false, length = 100)
    private String speciality;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(nullable = false, length = 255)
    private String qualifications;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private boolean active = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "presence_status", nullable = false, length = 50)
    private PresenceStatus presenceStatus = PresenceStatus.NOT_CONFIRMED;

    @Column(name = "presence_notes", length = 255)
    private String presenceNotes;

    @Column(name = "presence_updated_at")
    private OffsetDateTime presenceUpdatedAt;

    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("startTime ASC")
    private List<DoctorSchedule> schedules = new ArrayList<>();

    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<DoctorLeave> leaves = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public Doctor() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhotographUrl() { return photographUrl; }
    public void setPhotographUrl(String photographUrl) { this.photographUrl = photographUrl; }

    public String getSpeciality() { return speciality; }
    public void setSpeciality(String speciality) { this.speciality = speciality; }

    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }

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

    public OffsetDateTime getPresenceUpdatedAt() { return presenceUpdatedAt; }
    public void setPresenceUpdatedAt(OffsetDateTime presenceUpdatedAt) { this.presenceUpdatedAt = presenceUpdatedAt; }

    public List<DoctorSchedule> getSchedules() { return schedules; }
    public void setSchedules(List<DoctorSchedule> schedules) { this.schedules = schedules; }

    public List<DoctorLeave> getLeaves() { return leaves; }
    public void setLeaves(List<DoctorLeave> leaves) { this.leaves = leaves; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
