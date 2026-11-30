package com.durgaprasad.hospital.dto;

import com.durgaprasad.hospital.entity.BedStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;

public class BedManagementDtos {

    // ================= WARD DTOS =================
    public static class WardDto {
        private Long id;
        private String wardName;
        private String wardType;
        private String floorOrLocation;
        private String description;
        private boolean active;
        private int totalBeds;
        private int availableBeds;
        private int occupiedBeds;
        private int reservedBeds;
        private int maintenanceBeds;

        public WardDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getWardName() { return wardName; }
        public void setWardName(String wardName) { this.wardName = wardName; }
        public String getWardType() { return wardType; }
        public void setWardType(String wardType) { this.wardType = wardType; }
        public String getFloorOrLocation() { return floorOrLocation; }
        public void setFloorOrLocation(String floorOrLocation) { this.floorOrLocation = floorOrLocation; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public int getTotalBeds() { return totalBeds; }
        public void setTotalBeds(int totalBeds) { this.totalBeds = totalBeds; }
        public int getAvailableBeds() { return availableBeds; }
        public void setAvailableBeds(int availableBeds) { this.availableBeds = availableBeds; }
        public int getOccupiedBeds() { return occupiedBeds; }
        public void setOccupiedBeds(int occupiedBeds) { this.occupiedBeds = occupiedBeds; }
        public int getReservedBeds() { return reservedBeds; }
        public void setReservedBeds(int reservedBeds) { this.reservedBeds = reservedBeds; }
        public int getMaintenanceBeds() { return maintenanceBeds; }
        public void setMaintenanceBeds(int maintenanceBeds) { this.maintenanceBeds = maintenanceBeds; }
    }

    public static class CreateWardRequest {
        @NotBlank(message = "Ward name is required")
        private String wardName;

        @NotBlank(message = "Ward type is required (e.g. General Ward, ICU, Semi-Private)")
        private String wardType;

        private String floorOrLocation;
        private String description;
        private boolean active = true;

        public CreateWardRequest() {}

        public String getWardName() { return wardName; }
        public void setWardName(String wardName) { this.wardName = wardName; }
        public String getWardType() { return wardType; }
        public void setWardType(String wardType) { this.wardType = wardType; }
        public String getFloorOrLocation() { return floorOrLocation; }
        public void setFloorOrLocation(String floorOrLocation) { this.floorOrLocation = floorOrLocation; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    // ================= BED DTOS =================
    public static class BedDto {
        private Long id;
        private String bedNumber;
        private Long wardId;
        private String wardName;
        private String wardType;
        private String bedCategory;
        private BedStatus status;
        private String notes;
        private boolean active;
        private Long version;
        private OffsetDateTime updatedAt;
        private String currentAdmissionReference; // Only for staff/admin

        public BedDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getBedNumber() { return bedNumber; }
        public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }
        public Long getWardId() { return wardId; }
        public void setWardId(Long wardId) { this.wardId = wardId; }
        public String getWardName() { return wardName; }
        public void setWardName(String wardName) { this.wardName = wardName; }
        public String getWardType() { return wardType; }
        public void setWardType(String wardType) { this.wardType = wardType; }
        public String getBedCategory() { return bedCategory; }
        public void setBedCategory(String bedCategory) { this.bedCategory = bedCategory; }
        public BedStatus getStatus() { return status; }
        public void setStatus(BedStatus status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Long getVersion() { return version; }
        public void setVersion(Long version) { this.version = version; }
        public OffsetDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
        public String getCurrentAdmissionReference() { return currentAdmissionReference; }
        public void setCurrentAdmissionReference(String currentAdmissionReference) { this.currentAdmissionReference = currentAdmissionReference; }
    }

    public static class CreateBedRequest {
        @NotNull(message = "Ward ID is required")
        private Long wardId;

        @NotBlank(message = "Bed number is required")
        private String bedNumber;

        @NotBlank(message = "Bed category is required (e.g. Standard, Intensive Care, Ventilator)")
        private String bedCategory;

        private BedStatus status = BedStatus.AVAILABLE;
        private String notes;
        private boolean active = true;

        public CreateBedRequest() {}

        public Long getWardId() { return wardId; }
        public void setWardId(Long wardId) { this.wardId = wardId; }
        public String getBedNumber() { return bedNumber; }
        public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }
        public String getBedCategory() { return bedCategory; }
        public void setBedCategory(String bedCategory) { this.bedCategory = bedCategory; }
        public BedStatus getStatus() { return status; }
        public void setStatus(BedStatus status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class UpdateBedStatusRequest {
        @NotNull(message = "Status is required")
        private BedStatus status;

        private String notes;

        public UpdateBedStatusRequest() {}

        public BedStatus getStatus() { return status; }
        public void setStatus(BedStatus status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    // ================= ADMISSION & DISCHARGE DTOS =================
    public static class AdmissionRequest {
        @NotNull(message = "Bed ID is required")
        private Long bedId;

        @NotBlank(message = "Patient identifier or admission ID is required (e.g. ADM-2026-001)")
        private String patientIdentifier;

        private String patientName; // Staff internal only
        private String contactNumber;
        private String notes;

        public AdmissionRequest() {}

        public Long getBedId() { return bedId; }
        public void setBedId(Long bedId) { this.bedId = bedId; }
        public String getPatientIdentifier() { return patientIdentifier; }
        public void setPatientIdentifier(String patientIdentifier) { this.patientIdentifier = patientIdentifier; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getContactNumber() { return contactNumber; }
        public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class DischargeRequest {
        private String notes;

        public DischargeRequest() {}

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class BedAssignmentDto {
        private Long id;
        private Long bedId;
        private String bedNumber;
        private String wardName;
        private String patientIdentifier;
        private String patientName;
        private String contactNumber;
        private String assignedByUsername;
        private String dischargedByUsername;
        private OffsetDateTime admissionTimestamp;
        private OffsetDateTime dischargeTimestamp;
        private String status;
        private String notes;

        public BedAssignmentDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getBedId() { return bedId; }
        public void setBedId(Long bedId) { this.bedId = bedId; }
        public String getBedNumber() { return bedNumber; }
        public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }
        public String getWardName() { return wardName; }
        public void setWardName(String wardName) { this.wardName = wardName; }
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
    }

    // ================= PUBLIC AGGREGATE DTO =================
    public static class PublicBedAvailabilityDto {
        private String wardName;
        private String bedCategory;
        private int totalBeds;
        private int availableBeds;
        private int occupiedBeds;
        private int maintenanceBeds;
        private OffsetDateTime lastUpdatedTime;
        private String notice = "Availability is subject to confirmation by hospital staff. Please contact the hospital before visiting.";

        public PublicBedAvailabilityDto() {}

        public PublicBedAvailabilityDto(
                String wardName,
                String bedCategory,
                int totalBeds,
                int availableBeds,
                int occupiedBeds,
                int maintenanceBeds,
                OffsetDateTime lastUpdatedTime
        ) {
            this.wardName = wardName;
            this.bedCategory = bedCategory;
            this.totalBeds = totalBeds;
            this.availableBeds = availableBeds;
            this.occupiedBeds = occupiedBeds;
            this.maintenanceBeds = maintenanceBeds;
            this.lastUpdatedTime = lastUpdatedTime;
        }

        public String getWardName() { return wardName; }
        public void setWardName(String wardName) { this.wardName = wardName; }
        public String getBedCategory() { return bedCategory; }
        public void setBedCategory(String bedCategory) { this.bedCategory = bedCategory; }
        public int getTotalBeds() { return totalBeds; }
        public void setTotalBeds(int totalBeds) { this.totalBeds = totalBeds; }
        public int getAvailableBeds() { return availableBeds; }
        public void setAvailableBeds(int availableBeds) { this.availableBeds = availableBeds; }
        public int getOccupiedBeds() { return occupiedBeds; }
        public void setOccupiedBeds(int occupiedBeds) { this.occupiedBeds = occupiedBeds; }
        public int getMaintenanceBeds() { return maintenanceBeds; }
        public void setMaintenanceBeds(int maintenanceBeds) { this.maintenanceBeds = maintenanceBeds; }
        public OffsetDateTime getLastUpdatedTime() { return lastUpdatedTime; }
        public void setLastUpdatedTime(OffsetDateTime lastUpdatedTime) { this.lastUpdatedTime = lastUpdatedTime; }
        public String getNotice() { return notice; }
        public void setNotice(String notice) { this.notice = notice; }
    }
}
