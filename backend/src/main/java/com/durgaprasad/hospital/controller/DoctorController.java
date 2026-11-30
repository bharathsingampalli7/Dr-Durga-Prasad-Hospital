package com.durgaprasad.hospital.controller;

import com.durgaprasad.hospital.dto.DoctorDtos.*;
import com.durgaprasad.hospital.entity.DoctorLeave;
import com.durgaprasad.hospital.service.DoctorService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    // ================= PUBLIC DOCTOR DIRECTORY =================
    @GetMapping("/doctors/public")
    public ResponseEntity<List<DoctorResponseDto>> getPublicDoctors(
            @RequestParam(required = false) String speciality,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(doctorService.getPublicDoctors(speciality, search));
    }

    @GetMapping("/doctors/public/{id}")
    public ResponseEntity<DoctorResponseDto> getPublicDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @GetMapping("/doctors/public/specialities")
    public ResponseEntity<List<String>> getPublicSpecialities() {
        return ResponseEntity.ok(doctorService.getPublicSpecialities());
    }

    // ================= SECURED DOCTOR ADMIN =================
    @GetMapping("/admin/doctors")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<DoctorResponseDto>> getAllDoctorsForAdmin() {
        return ResponseEntity.ok(doctorService.getAllDoctorsForAdmin());
    }

    @PostMapping("/admin/doctors")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<DoctorResponseDto> createDoctor(
            @Valid @RequestBody CreateDoctorRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(doctorService.createDoctor(request, httpRequest));
    }

    @PutMapping("/admin/doctors/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<DoctorResponseDto> updateDoctor(
            @PathVariable Long id,
            @Valid @RequestBody CreateDoctorRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(doctorService.updateDoctor(id, request, httpRequest));
    }

    @PatchMapping("/admin/doctors/{id}/presence")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<DoctorResponseDto> updatePresence(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePresenceRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(doctorService.updatePresence(id, request, httpRequest));
    }

    @DeleteMapping("/admin/doctors/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Void> deactivateDoctor(
            @PathVariable Long id,
            HttpServletRequest httpRequest
    ) {
        doctorService.deactivateDoctor(id, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= DOCTOR SCHEDULES =================
    @GetMapping("/admin/doctors/{id}/schedules")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STAFF')")
    public ResponseEntity<List<ScheduleDto>> getDoctorSchedules(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorSchedules(id));
    }

    @PostMapping("/admin/doctors/{id}/schedules")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<ScheduleDto> addDoctorSchedule(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(doctorService.addSchedule(id, request, httpRequest));
    }

    @DeleteMapping("/admin/doctors/schedules/{scheduleId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<Void> deleteSchedule(
            @PathVariable Long scheduleId,
            HttpServletRequest httpRequest
    ) {
        doctorService.deleteSchedule(scheduleId, httpRequest);
        return ResponseEntity.noContent().build();
    }

    // ================= DOCTOR LEAVES =================
    @PostMapping("/admin/doctors/{id}/leaves")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'HOSPITAL_ADMIN')")
    public ResponseEntity<DoctorLeave> markLeave(
            @PathVariable Long id,
            @Valid @RequestBody LeaveRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(doctorService.markLeave(id, request, httpRequest));
    }
}
