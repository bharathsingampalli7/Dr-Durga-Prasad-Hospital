package com.durgaprasad.hospital.controller;

import com.durgaprasad.hospital.dto.BedManagementDtos.*;
import com.durgaprasad.hospital.service.BedManagementService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BedManagementController {

    private final BedManagementService bedManagementService;

    public BedManagementController(BedManagementService bedManagementService) {
        this.bedManagementService = bedManagementService;
    }

    // ================= 1. PUBLIC AGGREGATED BED AVAILABILITY =================
    // Purely statistical aggregates; strictly never exposes patient or individual assignment details
    @GetMapping("/beds/public/availability")
    public ResponseEntity<List<PublicBedAvailabilityDto>> getPublicBedAvailability() {
        return ResponseEntity.ok(bedManagementService.getPublicAggregatedAvailability());
    }

    // ================= 2. SECURED WARD MANAGEMENT =================
    @GetMapping("/admin/wards")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<WardDto>> getWards() {
        return ResponseEntity.ok(bedManagementService.getAllWards());
    }

    @PostMapping("/admin/wards")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<WardDto> createWard(
            @Valid @RequestBody CreateWardRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.createWard(request, httpRequest));
    }

    @PutMapping("/admin/wards/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<WardDto> updateWard(
            @PathVariable Long id,
            @Valid @RequestBody CreateWardRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.updateWard(id, request, httpRequest));
    }

    @DeleteMapping("/admin/wards/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Void> deleteWard(@PathVariable Long id, HttpServletRequest httpRequest) {
        bedManagementService.deleteWard(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= 3. SECURED INDIVIDUAL BED MANAGEMENT =================
    @GetMapping("/admin/beds")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<BedDto>> getBeds(@RequestParam(required = false) Long wardId) {
        if (wardId != null) {
            return ResponseEntity.ok(bedManagementService.getBedsByWard(wardId));
        }
        return ResponseEntity.ok(bedManagementService.getAllBeds());
    }

    @PostMapping("/admin/beds")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<BedDto> createBed(
            @Valid @RequestBody CreateBedRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.createBed(request, httpRequest));
    }

    @PutMapping("/admin/beds/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<BedDto> updateBed(
            @PathVariable Long id,
            @Valid @RequestBody CreateBedRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.updateBed(id, request, httpRequest));
    }

    @DeleteMapping("/admin/beds/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Void> deleteBed(@PathVariable Long id, HttpServletRequest httpRequest) {
        bedManagementService.deleteBed(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/admin/beds/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<BedDto> updateBedStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBedStatusRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.updateBedStatus(id, request, httpRequest));
    }

    // ================= 4. SECURED ADMISSION & DISCHARGE WORKFLOW =================
    @PostMapping("/admin/beds/admissions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<BedAssignmentDto> admitPatient(
            @Valid @RequestBody AdmissionRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.admitPatient(request, httpRequest));
    }

    @PostMapping("/admin/beds/assignments/{assignmentId}/discharge")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<BedAssignmentDto> dischargePatient(
            @PathVariable Long assignmentId,
            @RequestBody(required = false) DischargeRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(bedManagementService.dischargePatient(assignmentId, request, httpRequest));
    }

    @GetMapping("/admin/beds/{bedId}/assignments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF', 'AUDITOR')")
    public ResponseEntity<List<BedAssignmentDto>> getBedAssignmentHistory(@PathVariable Long bedId) {
        return ResponseEntity.ok(bedManagementService.getBedAssignmentHistory(bedId));
    }

    @GetMapping("/admin/beds/assignments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF', 'AUDITOR')")
    public ResponseEntity<List<BedAssignmentDto>> getAllRecentAssignments() {
        return ResponseEntity.ok(bedManagementService.getAllRecentAssignments());
    }
}
