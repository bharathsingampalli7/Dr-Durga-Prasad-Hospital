package com.durgaprasad.hospital.controller;

import com.durgaprasad.hospital.dto.HospitalDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.service.AuditService;
import com.durgaprasad.hospital.service.HospitalManagementService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class HospitalController {

    private final HospitalManagementService hospitalService;
    private final AuditService auditService;

    public HospitalController(HospitalManagementService hospitalService, AuditService auditService) {
        this.hospitalService = hospitalService;
        this.auditService = auditService;
    }

    // ================= PUBLIC ENDPOINTS =================
    @GetMapping("/hospital-profile/public")
    public ResponseEntity<HospitalProfileDto> getPublicProfile() {
        return ResponseEntity.ok(hospitalService.getHospitalProfile());
    }

    @GetMapping("/location/public")
    public ResponseEntity<LocationResponseDto> getPublicLocation() {
        return ResponseEntity.ok(hospitalService.getHospitalLocation());
    }

    @PutMapping("/admin/location")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<LocationResponseDto> updateLocation(
            @RequestBody UpdateLocationRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.updateHospitalLocation(request, httpRequest));
    }

    @GetMapping("/departments/public")
    public ResponseEntity<List<Department>> getPublicDepartments() {
        return ResponseEntity.ok(hospitalService.getPublicDepartments());
    }

    @GetMapping("/facilities/public")
    public ResponseEntity<List<Facility>> getPublicFacilities() {
        return ResponseEntity.ok(hospitalService.getAllFacilities());
    }

    // ================= SECURED PROFILE ENDPOINTS =================
    @PutMapping("/admin/hospital-profile")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<HospitalProfile> updateProfile(
            @Valid @RequestBody UpdateHospitalProfileRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.updateHospitalProfile(request, httpRequest));
    }

    // ================= SECURED BED CAPACITIES =================
    @GetMapping("/admin/bed-capacities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<BedCapacity>> getAllBedCapacities() {
        return ResponseEntity.ok(hospitalService.getAllBedCapacities());
    }

    @PostMapping("/admin/bed-capacities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<BedCapacity> addBedCapacity(
            @Valid @RequestBody BedCapacityRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.addBedCapacity(request, httpRequest));
    }

    @PutMapping("/admin/bed-capacities/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<BedCapacity> updateBedCapacity(
            @PathVariable Long id,
            @Valid @RequestBody BedCapacityRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.updateBedCapacity(id, request, httpRequest));
    }

    @DeleteMapping("/admin/bed-capacities/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteBedCapacity(@PathVariable Long id, HttpServletRequest httpRequest) {
        hospitalService.deleteBedCapacity(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= SECURED DEPARTMENTS =================
    @GetMapping("/admin/departments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<Department>> getAllDepartments() {
        return ResponseEntity.ok(hospitalService.getAllDepartments());
    }

    @PostMapping("/admin/departments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Department> createDepartment(
            @Valid @RequestBody DepartmentRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.createDepartment(request, httpRequest));
    }

    @PutMapping("/admin/departments/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Department> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.updateDepartment(id, request, httpRequest));
    }

    @DeleteMapping("/admin/departments/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteDepartment(@PathVariable Long id, HttpServletRequest httpRequest) {
        hospitalService.deleteDepartment(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= SECURED FACILITIES =================
    @GetMapping("/admin/facilities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<Facility>> getAllFacilities() {
        return ResponseEntity.ok(hospitalService.getAllFacilities());
    }

    @PostMapping("/admin/facilities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Facility> createFacility(
            @Valid @RequestBody FacilityRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.createFacility(request, httpRequest));
    }

    @PutMapping("/admin/facilities/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Facility> updateFacility(
            @PathVariable Long id,
            @Valid @RequestBody FacilityRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(hospitalService.updateFacility(id, request, httpRequest));
    }

    @DeleteMapping("/admin/facilities/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteFacility(@PathVariable Long id, HttpServletRequest httpRequest) {
        hospitalService.deleteFacility(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= AUDIT LOGS =================
    @GetMapping("/admin/audit-logs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'AUDITOR')")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(auditService.getRecentLogs());
    }
}
