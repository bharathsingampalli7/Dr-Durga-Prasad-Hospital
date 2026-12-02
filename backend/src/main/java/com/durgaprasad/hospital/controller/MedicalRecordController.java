package com.durgaprasad.hospital.controller;

import com.durgaprasad.hospital.dto.MedicalRecordDtos.*;
import com.durgaprasad.hospital.entity.MedicalDocument;
import com.durgaprasad.hospital.entity.MedicalRecordAuditLog;
import com.durgaprasad.hospital.service.MedicalRecordService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/emr")
public class MedicalRecordController {

    private final MedicalRecordService medicalRecordService;

    public MedicalRecordController(MedicalRecordService medicalRecordService) {
        this.medicalRecordService = medicalRecordService;
    }

    @PostMapping("/public/register")
    public ResponseEntity<?> registerPatient(@Valid @RequestBody PatientRegisterRequest request) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(medicalRecordService.registerPatient(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/patient/profile")
    public ResponseEntity<PatientProfileDto> getOwnProfile(Authentication auth, HttpServletRequest req) {
        return ResponseEntity.ok(medicalRecordService.getOwnProfile(auth.getName(), req.getRemoteAddr()));
    }

    @PutMapping("/patient/profile")
    public ResponseEntity<PatientProfileDto> updateOwnProfile(
            @RequestBody PatientProfileDto dto,
            Authentication auth,
            HttpServletRequest req
    ) {
        return ResponseEntity.ok(medicalRecordService.updateOwnProfile(auth.getName(), dto, req.getRemoteAddr()));
    }

    @GetMapping("/patient/records")
    public ResponseEntity<List<MedicalRecordDto>> getOwnRecords(
            @RequestParam(required = false) String type,
            Authentication auth,
            HttpServletRequest req
    ) {
        return ResponseEntity.ok(medicalRecordService.getOwnRecords(auth.getName(), type, req.getRemoteAddr()));
    }

    @GetMapping("/patient/documents/{docId}")
    public ResponseEntity<byte[]> downloadOwnDocument(
            @PathVariable Long docId,
            Authentication auth,
            HttpServletRequest req
    ) {
        MedicalDocument doc = medicalRecordService.getDocumentForPatient(docId, auth.getName(), req.getRemoteAddr());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
                .contentType(MediaType.parseMediaType(doc.getContentType()))
                .body(doc.getFileData());
    }

    @GetMapping("/doctor/patients")
    public ResponseEntity<List<PatientProfileDto>> searchPatients(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(medicalRecordService.searchPatients(query));
    }

    @GetMapping("/doctor/patients/{patientProfileId}/records")
    public ResponseEntity<List<MedicalRecordDto>> getPatientRecords(
            @PathVariable Long patientProfileId,
            Authentication auth,
            HttpServletRequest req
    ) {
        return ResponseEntity.ok(medicalRecordService.getRecordsForPatient(
                patientProfileId, auth.getName(), extractRoles(auth), req.getRemoteAddr()));
    }

    @PostMapping("/doctor/records")
    public ResponseEntity<MedicalRecordDto> createRecord(
            @Valid @RequestBody CreateMedicalRecordRequest request,
            Authentication auth,
            HttpServletRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                medicalRecordService.createRecord(request, auth.getName(), extractRoles(auth), req.getRemoteAddr()));
    }

    @PutMapping("/doctor/records/{recordId}")
    public ResponseEntity<MedicalRecordDto> updateRecord(
            @PathVariable Long recordId,
            @RequestBody CreateMedicalRecordRequest request,
            Authentication auth,
            HttpServletRequest req
    ) {
        return ResponseEntity.ok(
                medicalRecordService.updateRecord(recordId, request, auth.getName(), extractRoles(auth), req.getRemoteAddr()));
    }

    @PostMapping("/doctor/records/{recordId}/documents")
    public ResponseEntity<?> uploadDocument(
            @PathVariable Long recordId,
            @RequestParam("file") MultipartFile file,
            Authentication auth,
            HttpServletRequest req
    ) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    medicalRecordService.uploadDocument(recordId, file, auth.getName(), extractRoles(auth), req.getRemoteAddr()));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to store document"));
        }
    }

    @GetMapping("/doctor/documents/{docId}")
    public ResponseEntity<byte[]> downloadDocumentForStaff(
            @PathVariable Long docId,
            Authentication auth,
            HttpServletRequest req
    ) {
        MedicalDocument doc = medicalRecordService.getDocumentForStaff(docId, auth.getName(), extractRoles(auth), req.getRemoteAddr());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
                .contentType(MediaType.parseMediaType(doc.getContentType()))
                .body(doc.getFileData());
    }

    @GetMapping("/admin/audit-logs")
    public ResponseEntity<List<MedicalRecordAuditLog>> getEmrAuditLogs() {
        return ResponseEntity.ok(medicalRecordService.getAuditLogs());
    }

    private String extractRoles(Authentication auth) {
        if (auth == null) return "UNKNOWN";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(","));
    }
}
