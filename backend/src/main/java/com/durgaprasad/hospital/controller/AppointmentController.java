package com.durgaprasad.hospital.controller;

import com.durgaprasad.hospital.dto.AppointmentDtos.*;
import com.durgaprasad.hospital.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping("/appointments/public/slots")
    public ResponseEntity<SlotAvailabilityResponse> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(appointmentService.getAvailableSlots(doctorId, date));
    }

    @PostMapping("/appointments/public/book")
    public ResponseEntity<?> bookAppointment(@Valid @RequestBody BookAppointmentRequest request) {
        try {
            AppointmentResponse created = appointmentService.bookAppointment(request, null);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/appointments/public/history")
    public ResponseEntity<List<AppointmentResponse>> getHistory(
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String code
    ) {
        return ResponseEntity.ok(appointmentService.getAppointmentHistory(phone, code));
    }

    @PatchMapping("/appointments/public/{code}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable String code) {
        try {
            return ResponseEntity.ok(appointmentService.cancelAppointment(code));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/admin/appointments")
    public ResponseEntity<List<AppointmentResponse>> getAllAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @PatchMapping("/admin/appointments/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAppointmentStatusRequest request,
            Authentication authentication
    ) {
        String username = authentication != null ? authentication.getName() : "admin";
        return ResponseEntity.ok(appointmentService.updateStatus(id, request.getStatus(), username));
    }
}
