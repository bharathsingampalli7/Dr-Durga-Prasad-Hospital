package com.durgaprasad.hospital.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class HospitalDtos {

    public static class HospitalProfileDto {
        private Long id;
        private String hospitalName;
        private String hospitalType;
        private String locationAddress;
        private String landmark;
        private String mandal;
        private String district;
        private String state;
        private String pincode;
        private String country;
        private String logoUrl;
        private String logoFilename;
        private String existingRecordsType;
        private String status;
        private Double latitude;
        private Double longitude;
        private boolean coordinatesVerified;
        private int totalBedsAcrossUnits;
        private int totalAvailableBeds;

        public HospitalProfileDto() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
        public String getHospitalType() { return hospitalType; }
        public void setHospitalType(String hospitalType) { this.hospitalType = hospitalType; }
        public String getLocationAddress() { return locationAddress; }
        public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }
        public String getLandmark() { return landmark; }
        public void setLandmark(String landmark) { this.landmark = landmark; }
        public String getMandal() { return mandal; }
        public void setMandal(String mandal) { this.mandal = mandal; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPincode() { return pincode; }
        public void setPincode(String pincode) { this.pincode = pincode; }
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        public String getLogoFilename() { return logoFilename; }
        public void setLogoFilename(String logoFilename) { this.logoFilename = logoFilename; }
        public String getExistingRecordsType() { return existingRecordsType; }
        public void setExistingRecordsType(String existingRecordsType) { this.existingRecordsType = existingRecordsType; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public boolean isCoordinatesVerified() { return coordinatesVerified; }
        public void setCoordinatesVerified(boolean coordinatesVerified) { this.coordinatesVerified = coordinatesVerified; }
        public int getTotalBedsAcrossUnits() { return totalBedsAcrossUnits; }
        public void setTotalBedsAcrossUnits(int totalBedsAcrossUnits) { this.totalBedsAcrossUnits = totalBedsAcrossUnits; }
        public int getTotalAvailableBeds() { return totalAvailableBeds; }
        public void setTotalAvailableBeds(int totalAvailableBeds) { this.totalAvailableBeds = totalAvailableBeds; }
    }

    public static class UpdateHospitalProfileRequest {
        @NotBlank(message = "Hospital name cannot be blank")
        private String hospitalName;

        @NotBlank(message = "Location address cannot be blank")
        private String locationAddress;

        private String landmark;
        private String mandal;
        private String district;
        private String state;
        private String pincode;
        private String logoUrl;
        private String existingRecordsType;
        private Double latitude;
        private Double longitude;
        private Boolean coordinatesVerified;

        public UpdateHospitalProfileRequest() {}

        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
        public String getLocationAddress() { return locationAddress; }
        public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }
        public String getLandmark() { return landmark; }
        public void setLandmark(String landmark) { this.landmark = landmark; }
        public String getMandal() { return mandal; }
        public void setMandal(String mandal) { this.mandal = mandal; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPincode() { return pincode; }
        public void setPincode(String pincode) { this.pincode = pincode; }
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        public String getExistingRecordsType() { return existingRecordsType; }
        public void setExistingRecordsType(String existingRecordsType) { this.existingRecordsType = existingRecordsType; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Boolean getCoordinatesVerified() { return coordinatesVerified; }
        public void setCoordinatesVerified(Boolean coordinatesVerified) { this.coordinatesVerified = coordinatesVerified; }
    }

    public static class LocationResponseDto {
        private String hospitalName;
        private String locationAddress;
        private String landmark;
        private String mandal;
        private String district;
        private String state;
        private String pincode;
        private String country;
        private Double latitude;
        private Double longitude;
        private boolean coordinatesVerified;
        private String directionsUrl;
        private String googleMapsUrl;

        public LocationResponseDto() {}

        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
        public String getLocationAddress() { return locationAddress; }
        public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }
        public String getLandmark() { return landmark; }
        public void setLandmark(String landmark) { this.landmark = landmark; }
        public String getMandal() { return mandal; }
        public void setMandal(String mandal) { this.mandal = mandal; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPincode() { return pincode; }
        public void setPincode(String pincode) { this.pincode = pincode; }
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public boolean isCoordinatesVerified() { return coordinatesVerified; }
        public void setCoordinatesVerified(boolean coordinatesVerified) { this.coordinatesVerified = coordinatesVerified; }
        public String getDirectionsUrl() { return directionsUrl; }
        public void setDirectionsUrl(String directionsUrl) { this.directionsUrl = directionsUrl; }
        public String getGoogleMapsUrl() { return googleMapsUrl; }
        public void setGoogleMapsUrl(String googleMapsUrl) { this.googleMapsUrl = googleMapsUrl; }
    }

    public static class UpdateLocationRequest {
        private Double latitude;
        private Double longitude;
        private Boolean coordinatesVerified;

        public UpdateLocationRequest() {}

        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Boolean getCoordinatesVerified() { return coordinatesVerified; }
        public void setCoordinatesVerified(Boolean coordinatesVerified) { this.coordinatesVerified = coordinatesVerified; }
    }

    public static class BedCapacityRequest {
        @NotBlank(message = "Ward or unit name is required")
        private String wardOrUnitName;

        @NotBlank(message = "Bed category is required")
        private String bedCategory;

        @Min(value = 0, message = "Total beds must be 0 or positive")
        private int totalBeds;

        @Min(value = 0, message = "Available beds must be 0 or positive")
        private int availableBeds;

        @Min(value = 0, message = "Occupied beds must be 0 or positive")
        private int occupiedBeds;

        @Min(value = 0, message = "Under maintenance beds must be 0 or positive")
        private int underMaintenanceBeds;

        private boolean active = true;

        public BedCapacityRequest() {}

        public String getWardOrUnitName() { return wardOrUnitName; }
        public void setWardOrUnitName(String wardOrUnitName) { this.wardOrUnitName = wardOrUnitName; }
        public String getBedCategory() { return bedCategory; }
        public void setBedCategory(String bedCategory) { this.bedCategory = bedCategory; }
        public int getTotalBeds() { return totalBeds; }
        public void setTotalBeds(int totalBeds) { this.totalBeds = totalBeds; }
        public int getAvailableBeds() { return availableBeds; }
        public void setAvailableBeds(int availableBeds) { this.availableBeds = availableBeds; }
        public int getOccupiedBeds() { return occupiedBeds; }
        public void setOccupiedBeds(int occupiedBeds) { this.occupiedBeds = occupiedBeds; }
        public int getUnderMaintenanceBeds() { return underMaintenanceBeds; }
        public void setUnderMaintenanceBeds(int underMaintenanceBeds) { this.underMaintenanceBeds = underMaintenanceBeds; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class DepartmentRequest {
        @NotBlank(message = "Department name is required")
        private String name;

        @NotBlank(message = "Display name is required")
        private String displayName;

        @NotBlank(message = "Code is required")
        private String code;

        private String description;
        private String iconName;
        private boolean active = true;
        private Integer displayOrder = 0;

        public DepartmentRequest() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDisplayName() { return displayName; }
        public void setDisplayName(String displayName) { this.displayName = displayName; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getIconName() { return iconName; }
        public void setIconName(String iconName) { this.iconName = iconName; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    }

    public static class FacilityRequest {
        @NotBlank(message = "Facility name is required")
        private String name;

        @NotBlank(message = "Display name is required")
        private String displayName;

        @NotBlank(message = "Code is required")
        private String code;

        private String description;
        private String iconName;
        private boolean configuredCategory = true;
        private boolean confirmedOperational = false;
        private String operationalStatus = "PENDING_VERIFICATION";
        private Integer displayOrder = 0;

        public FacilityRequest() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDisplayName() { return displayName; }
        public void setDisplayName(String displayName) { this.displayName = displayName; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getIconName() { return iconName; }
        public void setIconName(String iconName) { this.iconName = iconName; }
        public boolean isConfiguredCategory() { return configuredCategory; }
        public void setConfiguredCategory(boolean configuredCategory) { this.configuredCategory = configuredCategory; }
        public boolean isConfirmedOperational() { return confirmedOperational; }
        public void setConfirmedOperational(boolean confirmedOperational) { this.confirmedOperational = confirmedOperational; }
        public String getOperationalStatus() { return operationalStatus; }
        public void setOperationalStatus(String operationalStatus) { this.operationalStatus = operationalStatus; }
        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    }
}
