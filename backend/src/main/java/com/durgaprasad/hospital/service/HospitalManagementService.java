package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.dto.HospitalDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class HospitalManagementService {

    private final HospitalProfileRepository profileRepo;
    private final BedCapacityRepository bedCapacityRepo;
    private final DepartmentRepository departmentRepo;
    private final FacilityRepository facilityRepo;
    private final AuditService auditService;

    public HospitalManagementService(
            HospitalProfileRepository profileRepo,
            BedCapacityRepository bedCapacityRepo,
            DepartmentRepository departmentRepo,
            FacilityRepository facilityRepo,
            AuditService auditService
    ) {
        this.profileRepo = profileRepo;
        this.bedCapacityRepo = bedCapacityRepo;
        this.departmentRepo = departmentRepo;
        this.facilityRepo = facilityRepo;
        this.auditService = auditService;
    }

    // ================= HOSPITAL PROFILE =================
    @Transactional(readOnly = true)
    public HospitalProfileDto getHospitalProfile() {
        HospitalProfile profile = profileRepo.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new IllegalStateException("Hospital profile not found"));

        List<BedCapacity> activeBeds = bedCapacityRepo.findByActiveTrue();
        int totalBeds = activeBeds.stream().mapToInt(BedCapacity::getTotalBeds).sum();
        int availableBeds = activeBeds.stream().mapToInt(BedCapacity::getAvailableBeds).sum();

        HospitalProfileDto dto = new HospitalProfileDto();
        dto.setId(profile.getId());
        dto.setHospitalName(profile.getHospitalName());
        dto.setHospitalType(profile.getHospitalType());
        dto.setLocationAddress(profile.getLocationAddress());
        dto.setLandmark(profile.getLandmark());
        dto.setMandal(profile.getMandal());
        dto.setDistrict(profile.getDistrict());
        dto.setState(profile.getState());
        dto.setPincode(profile.getPincode());
        dto.setCountry(profile.getCountry());
        dto.setLatitude(profile.getLatitude());
        dto.setLongitude(profile.getLongitude());
        dto.setCoordinatesVerified(profile.isCoordinatesVerified());
        dto.setLogoUrl(profile.getLogoUrl());
        dto.setLogoFilename(profile.getLogoFilename());
        dto.setExistingRecordsType(profile.getExistingRecordsType());
        dto.setStatus(profile.getStatus());
        dto.setTotalBedsAcrossUnits(totalBeds);
        dto.setTotalAvailableBeds(availableBeds);
        return dto;
    }

    @Transactional(readOnly = true)
    public LocationResponseDto getHospitalLocation() {
        HospitalProfile profile = profileRepo.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new IllegalStateException("Hospital profile not found"));

        LocationResponseDto dto = new LocationResponseDto();
        dto.setHospitalName(profile.getHospitalName());
        dto.setLocationAddress(profile.getLocationAddress());
        dto.setLandmark(profile.getLandmark());
        dto.setMandal(profile.getMandal());
        dto.setDistrict(profile.getDistrict());
        dto.setState(profile.getState());
        dto.setPincode(profile.getPincode());
        dto.setCountry(profile.getCountry());
        dto.setLatitude(profile.getLatitude());
        dto.setLongitude(profile.getLongitude());
        dto.setCoordinatesVerified(profile.isCoordinatesVerified());

        // Construct directions and Google Maps URLs
        String encodedAddress = java.net.URLEncoder.encode(profile.getLocationAddress(), java.nio.charset.StandardCharsets.UTF_8);
        dto.setGoogleMapsUrl("https://www.google.com/maps/search/?api=1&query=" + encodedAddress);
        dto.setDirectionsUrl("https://www.google.com/maps/dir/?api=1&destination=" + encodedAddress);

        return dto;
    }

    @Transactional
    public LocationResponseDto updateHospitalLocation(UpdateLocationRequest req, HttpServletRequest request) {
        HospitalProfile profile = profileRepo.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new IllegalStateException("Hospital profile not found"));

        if (req.getLatitude() != null) profile.setLatitude(req.getLatitude());
        if (req.getLongitude() != null) profile.setLongitude(req.getLongitude());
        if (req.getCoordinatesVerified() != null) profile.setCoordinatesVerified(req.getCoordinatesVerified());

        HospitalProfile saved = profileRepo.save(profile);
        auditService.logAction("UPDATE_LOCATION_COORDINATES", "HospitalProfile", saved.getId().toString(),
                "Updated coordinates (Lat: " + saved.getLatitude() + ", Lng: " + saved.getLongitude() + ", Verified: " + saved.isCoordinatesVerified() + ")", request);

        return getHospitalLocation();
    }

    @Transactional
    public HospitalProfile updateHospitalProfile(UpdateHospitalProfileRequest req, HttpServletRequest request) {
        HospitalProfile profile = profileRepo.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new IllegalStateException("Hospital profile not found"));

        profile.setHospitalName(req.getHospitalName());
        profile.setLocationAddress(req.getLocationAddress());
        if (req.getLandmark() != null) profile.setLandmark(req.getLandmark());
        if (req.getMandal() != null) profile.setMandal(req.getMandal());
        if (req.getDistrict() != null) profile.setDistrict(req.getDistrict());
        if (req.getState() != null) profile.setState(req.getState());
        if (req.getPincode() != null) profile.setPincode(req.getPincode());
        if (req.getLogoUrl() != null) profile.setLogoUrl(req.getLogoUrl());
        if (req.getExistingRecordsType() != null) profile.setExistingRecordsType(req.getExistingRecordsType());

        HospitalProfile saved = profileRepo.save(profile);
        auditService.logAction("UPDATE_PROFILE", "HospitalProfile", saved.getId().toString(), "Updated profile information", request);
        return saved;
    }

    // ================= BED CAPACITIES =================
    @Transactional(readOnly = true)
    public List<BedCapacity> getAllBedCapacities() {
        return bedCapacityRepo.findAll();
    }

    @Transactional
    public BedCapacity addBedCapacity(BedCapacityRequest req, HttpServletRequest request) {
        HospitalProfile profile = profileRepo.findFirstByOrderByIdAsc().orElse(null);
        BedCapacity bed = new BedCapacity();
        bed.setHospitalProfile(profile);
        bed.setWardOrUnitName(req.getWardOrUnitName());
        bed.setBedCategory(req.getBedCategory());
        bed.setTotalBeds(req.getTotalBeds());
        bed.setAvailableBeds(req.getAvailableBeds());
        bed.setOccupiedBeds(req.getOccupiedBeds());
        bed.setUnderMaintenanceBeds(req.getUnderMaintenanceBeds());
        bed.setActive(req.isActive());

        BedCapacity saved = bedCapacityRepo.save(bed);
        auditService.logAction("CREATE_BED_CAPACITY", "BedCapacity", saved.getId().toString(), "Created bed unit: " + saved.getWardOrUnitName(), request);
        return saved;
    }

    @Transactional
    public BedCapacity updateBedCapacity(Long id, BedCapacityRequest req, HttpServletRequest request) {
        BedCapacity bed = bedCapacityRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bed unit not found: " + id));

        bed.setWardOrUnitName(req.getWardOrUnitName());
        bed.setBedCategory(req.getBedCategory());
        bed.setTotalBeds(req.getTotalBeds());
        bed.setAvailableBeds(req.getAvailableBeds());
        bed.setOccupiedBeds(req.getOccupiedBeds());
        bed.setUnderMaintenanceBeds(req.getUnderMaintenanceBeds());
        bed.setActive(req.isActive());

        BedCapacity saved = bedCapacityRepo.save(bed);
        auditService.logAction("UPDATE_BED_CAPACITY", "BedCapacity", saved.getId().toString(), "Updated bed unit: " + saved.getWardOrUnitName(), request);
        return saved;
    }

    @Transactional
    public void deleteBedCapacity(Long id, HttpServletRequest request) {
        bedCapacityRepo.deleteById(id);
        auditService.logAction("DELETE_BED_CAPACITY", "BedCapacity", id.toString(), "Deleted bed unit", request);
    }

    // ================= DEPARTMENTS =================
    @Transactional(readOnly = true)
    public List<Department> getPublicDepartments() {
        return departmentRepo.findByActiveTrueOrderByDisplayOrderAsc();
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepo.findAllByOrderByDisplayOrderAsc();
    }

    @Transactional
    public Department createDepartment(DepartmentRequest req, HttpServletRequest request) {
        if (departmentRepo.existsByCode(req.getCode())) {
            throw new IllegalArgumentException("Department code already exists: " + req.getCode());
        }

        Department d = new Department();
        d.setName(req.getName());
        d.setDisplayName(req.getDisplayName());
        d.setCode(req.getCode());
        d.setDescription(req.getDescription());
        d.setIconName(req.getIconName());
        d.setActive(req.isActive());
        d.setDisplayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : 0);

        Department saved = departmentRepo.save(d);
        auditService.logAction("CREATE_DEPARTMENT", "Department", saved.getId().toString(), "Created department " + saved.getName(), request);
        return saved;
    }

    @Transactional
    public Department updateDepartment(Long id, DepartmentRequest req, HttpServletRequest request) {
        Department d = departmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Department not found: " + id));

        d.setName(req.getName());
        d.setDisplayName(req.getDisplayName());
        d.setDescription(req.getDescription());
        d.setIconName(req.getIconName());
        d.setActive(req.isActive());
        if (req.getDisplayOrder() != null) d.setDisplayOrder(req.getDisplayOrder());

        Department saved = departmentRepo.save(d);
        auditService.logAction("UPDATE_DEPARTMENT", "Department", saved.getId().toString(), "Updated department " + saved.getName(), request);
        return saved;
    }

    @Transactional
    public void deleteDepartment(Long id, HttpServletRequest request) {
        departmentRepo.deleteById(id);
        auditService.logAction("DELETE_DEPARTMENT", "Department", id.toString(), "Deleted department", request);
    }

    // ================= FACILITIES =================
    @Transactional(readOnly = true)
    public List<Facility> getAllFacilities() {
        return facilityRepo.findAllByOrderByDisplayOrderAsc();
    }

    @Transactional
    public Facility createFacility(FacilityRequest req, HttpServletRequest request) {
        if (facilityRepo.existsByCode(req.getCode())) {
            throw new IllegalArgumentException("Facility code already exists: " + req.getCode());
        }

        Facility f = new Facility();
        f.setName(req.getName());
        f.setDisplayName(req.getDisplayName());
        f.setCode(req.getCode());
        f.setDescription(req.getDescription());
        f.setIconName(req.getIconName());
        f.setConfiguredCategory(req.isConfiguredCategory());
        f.setConfirmedOperational(req.isConfirmedOperational());
        f.setOperationalStatus(req.getOperationalStatus());
        f.setDisplayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : 0);

        Facility saved = facilityRepo.save(f);
        auditService.logAction("CREATE_FACILITY", "Facility", saved.getId().toString(), "Created facility " + saved.getName(), request);
        return saved;
    }

    @Transactional
    public Facility updateFacility(Long id, FacilityRequest req, HttpServletRequest request) {
        Facility f = facilityRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Facility not found: " + id));

        f.setName(req.getName());
        f.setDisplayName(req.getDisplayName());
        f.setDescription(req.getDescription());
        f.setIconName(req.getIconName());
        f.setConfiguredCategory(req.isConfiguredCategory());
        f.setConfirmedOperational(req.isConfirmedOperational());
        f.setOperationalStatus(req.getOperationalStatus());
        if (req.getDisplayOrder() != null) f.setDisplayOrder(req.getDisplayOrder());

        Facility saved = facilityRepo.save(f);
        auditService.logAction("UPDATE_FACILITY", "Facility", saved.getId().toString(), "Updated facility " + saved.getName(), request);
        return saved;
    }

    @Transactional
    public void deleteFacility(Long id, HttpServletRequest request) {
        facilityRepo.deleteById(id);
        auditService.logAction("DELETE_FACILITY", "Facility", id.toString(), "Deleted facility", request);
    }
}
