package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.dto.MedicalRecordDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MedicalRecordService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final PatientProfileRepository patientProfileRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final MedicalDocumentRepository medicalDocumentRepository;
    private final MedicalRecordAuditLogRepository emrAuditLogRepository;
    private final DoctorRepository doctorRepository;

    public MedicalRecordService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            PatientProfileRepository patientProfileRepository,
            MedicalRecordRepository medicalRecordRepository,
            MedicalDocumentRepository medicalDocumentRepository,
            MedicalRecordAuditLogRepository emrAuditLogRepository,
            DoctorRepository doctorRepository
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.patientProfileRepository = patientProfileRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.medicalDocumentRepository = medicalDocumentRepository;
        this.emrAuditLogRepository = emrAuditLogRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public PatientProfileDto registerPatient(PatientRegisterRequest req) {
        if (userRepository.findByUsername(req.getUsername().trim()).isPresent()) {
            throw new IllegalArgumentException("Username is already taken");
        }
        Role patientRole = roleRepository.findByName("ROLE_PATIENT")
                .orElseThrow(() -> new IllegalStateException("ROLE_PATIENT not configured"));

        User user = new User();
        user.setUsername(req.getUsername().trim());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setFullName(req.getFullName().trim());
        user.setEmail(req.getEmail() != null && !req.getEmail().isBlank()
                ? req.getEmail().trim()
                : req.getUsername().trim() + "@patient.durgaprasadhospital.local");
        user.setPhoneNumber(req.getPhone().trim());
        user.setActive(true);
        user.setRoles(Set.of(patientRole));
        User savedUser = userRepository.save(user);

        PatientProfile profile = new PatientProfile();
        profile.setUserId(savedUser.getId());
        profile.setPatientCode("PAT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        profile.setFullName(req.getFullName().trim());
        profile.setPhone(req.getPhone().trim());
        profile.setEmail(req.getEmail());
        profile.setDateOfBirth(req.getDateOfBirth());
        profile.setGender(req.getGender());
        profile.setBloodGroup(req.getBloodGroup());
        profile.setAddress(req.getAddress());
        profile.setEmergencyContact(req.getEmergencyContact());
        PatientProfile savedProfile = patientProfileRepository.save(profile);

        logEmrAudit(null, savedProfile.getId(), "CREATE_PROFILE", savedUser.getUsername(), "ROLE_PATIENT",
                "Patient registered with code " + savedProfile.getPatientCode(), null);

        return toProfileDto(savedProfile);
    }

    public PatientProfileDto getOwnProfile(String username, String ipAddress) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        PatientProfile profile = patientProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
        logEmrAudit(null, profile.getId(), "VIEW_PROFILE", username, "ROLE_PATIENT", "Viewed own medical profile", ipAddress);
        return toProfileDto(profile);
    }

    @Transactional
    public PatientProfileDto updateOwnProfile(String username, PatientProfileDto dto, String ipAddress) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        PatientProfile profile = patientProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
        if (dto.getFullName() != null) profile.setFullName(dto.getFullName());
        if (dto.getPhone() != null) profile.setPhone(dto.getPhone());
        if (dto.getEmail() != null) profile.setEmail(dto.getEmail());
        if (dto.getDateOfBirth() != null) profile.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getGender() != null) profile.setGender(dto.getGender());
        if (dto.getBloodGroup() != null) profile.setBloodGroup(dto.getBloodGroup());
        if (dto.getAddress() != null) profile.setAddress(dto.getAddress());
        if (dto.getEmergencyContact() != null) profile.setEmergencyContact(dto.getEmergencyContact());
        if (dto.getAllergies() != null) profile.setAllergies(dto.getAllergies());
        if (dto.getChronicConditions() != null) profile.setChronicConditions(dto.getChronicConditions());
        PatientProfile saved = patientProfileRepository.save(profile);
        logEmrAudit(null, saved.getId(), "UPDATE_PROFILE", username, "ROLE_PATIENT", "Updated own medical profile", ipAddress);
        return toProfileDto(saved);
    }

    public List<MedicalRecordDto> getOwnRecords(String username, String recordType, String ipAddress) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        PatientProfile profile = patientProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));

        List<MedicalRecord> records = (recordType != null && !recordType.isBlank() && !"ALL".equalsIgnoreCase(recordType))
                ? medicalRecordRepository.findByPatientProfileIdAndRecordTypeOrderByRecordDateDescCreatedAtDesc(profile.getId(), recordType.toUpperCase())
                : medicalRecordRepository.findByPatientProfileIdOrderByRecordDateDescCreatedAtDesc(profile.getId());

        logEmrAudit(null, profile.getId(), "VIEW_RECORDS", username, "ROLE_PATIENT",
                "Viewed " + records.size() + " medical record(s)", ipAddress);
        return records.stream().map(this::toRecordDto).collect(Collectors.toList());
    }

    public List<PatientProfileDto> searchPatients(String query) {
        List<PatientProfile> list = (query == null || query.isBlank())
                ? patientProfileRepository.findAll()
                : patientProfileRepository.findByFullNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrPatientCodeContainingIgnoreCase(query, query, query);
        return list.stream().map(this::toProfileDto).collect(Collectors.toList());
    }

    public List<MedicalRecordDto> getRecordsForPatient(Long patientProfileId, String actorUsername, String actorRole, String ipAddress) {
        List<MedicalRecord> records = medicalRecordRepository.findByPatientProfileIdOrderByRecordDateDescCreatedAtDesc(patientProfileId);
        logEmrAudit(null, patientProfileId, "VIEW_PATIENT_RECORDS", actorUsername, actorRole,
                "Accessed " + records.size() + " record(s) for patientProfileId=" + patientProfileId, ipAddress);
        return records.stream().map(this::toRecordDto).collect(Collectors.toList());
    }

    @Transactional
    public MedicalRecordDto createRecord(CreateMedicalRecordRequest req, String actorUsername, String actorRole, String ipAddress) {
        PatientProfile profile = patientProfileRepository.findById(req.getPatientProfileId())
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
        Doctor doctor = req.getDoctorId() != null
                ? doctorRepository.findById(req.getDoctorId()).orElse(null)
                : null;

        MedicalRecord rec = new MedicalRecord();
        rec.setPatientProfile(profile);
        rec.setDoctor(doctor);
        rec.setRecordType(req.getRecordType().toUpperCase());
        rec.setTitle(req.getTitle().trim());
        rec.setDiagnosis(req.getDiagnosis());
        rec.setPrescriptionDetails(req.getPrescriptionDetails());
        rec.setDoctorNotes(req.getDoctorNotes());
        rec.setRecordDate(req.getRecordDate() != null ? req.getRecordDate() : LocalDate.now());
        rec.setCreatedByUsername(actorUsername);

        MedicalRecord saved = medicalRecordRepository.save(rec);
        logEmrAudit(saved.getId(), profile.getId(), "CREATE_RECORD", actorUsername, actorRole,
                "Created " + saved.getRecordType() + ": " + saved.getTitle(), ipAddress);
        return toRecordDto(saved);
    }

    @Transactional
    public MedicalRecordDto updateRecord(Long recordId, CreateMedicalRecordRequest req, String actorUsername, String actorRole, String ipAddress) {
        MedicalRecord rec = medicalRecordRepository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException("Medical record not found"));
        if (req.getRecordType() != null) rec.setRecordType(req.getRecordType().toUpperCase());
        if (req.getTitle() != null) rec.setTitle(req.getTitle().trim());
        if (req.getDiagnosis() != null) rec.setDiagnosis(req.getDiagnosis());
        if (req.getPrescriptionDetails() != null) rec.setPrescriptionDetails(req.getPrescriptionDetails());
        if (req.getDoctorNotes() != null) rec.setDoctorNotes(req.getDoctorNotes());
        if (req.getRecordDate() != null) rec.setRecordDate(req.getRecordDate());
        if (req.getDoctorId() != null) {
            rec.setDoctor(doctorRepository.findById(req.getDoctorId()).orElse(null));
        }

        MedicalRecord saved = medicalRecordRepository.save(rec);
        logEmrAudit(saved.getId(), saved.getPatientProfile().getId(), "UPDATE_RECORD", actorUsername, actorRole,
                "Updated " + saved.getRecordType() + ": " + saved.getTitle(), ipAddress);
        return toRecordDto(saved);
    }

    @Transactional
    public MedicalDocumentDto uploadDocument(Long recordId, MultipartFile file, String actorUsername, String actorRole, String ipAddress) throws IOException {
        MedicalRecord rec = medicalRecordRepository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException("Medical record not found"));

        MedicalDocument doc = new MedicalDocument();
        doc.setMedicalRecord(rec);
        doc.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "document");
        doc.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
        doc.setFileSize(file.getSize());
        doc.setFileData(file.getBytes());
        doc.setUploadedBy(actorUsername);

        MedicalDocument saved = medicalDocumentRepository.save(doc);
        logEmrAudit(rec.getId(), rec.getPatientProfile().getId(), "UPLOAD_DOCUMENT", actorUsername, actorRole,
                "Uploaded document: " + saved.getFileName(), ipAddress);
        return toDocDto(saved);
    }

    public MedicalDocument getDocumentForPatient(Long docId, String username, String ipAddress) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        PatientProfile profile = patientProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
        MedicalDocument doc = medicalDocumentRepository.findById(docId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));
        if (!doc.getMedicalRecord().getPatientProfile().getId().equals(profile.getId())) {
            throw new SecurityException("Access denied: document belongs to another patient");
        }
        logEmrAudit(doc.getMedicalRecord().getId(), profile.getId(), "DOWNLOAD_DOCUMENT", username, "ROLE_PATIENT",
                "Downloaded document: " + doc.getFileName(), ipAddress);
        return doc;
    }

    public MedicalDocument getDocumentForStaff(Long docId, String actorUsername, String actorRole, String ipAddress) {
        MedicalDocument doc = medicalDocumentRepository.findById(docId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));
        logEmrAudit(doc.getMedicalRecord().getId(), doc.getMedicalRecord().getPatientProfile().getId(),
                "DOWNLOAD_DOCUMENT", actorUsername, actorRole,
                "Downloaded document: " + doc.getFileName(), ipAddress);
        return doc;
    }

    public List<MedicalRecordAuditLog> getAuditLogs() {
        return emrAuditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    private void logEmrAudit(Long recordId, Long patientProfileId, String action, String performedBy, String role, String details, String ip) {
        MedicalRecordAuditLog log = new MedicalRecordAuditLog();
        log.setMedicalRecordId(recordId);
        log.setPatientProfileId(patientProfileId);
        log.setAction(action);
        log.setPerformedBy(performedBy);
        log.setUserRole(role);
        log.setDetails(details);
        log.setIpAddress(ip);
        emrAuditLogRepository.save(log);
    }

    private PatientProfileDto toProfileDto(PatientProfile p) {
        PatientProfileDto dto = new PatientProfileDto();
        dto.setId(p.getId());
        dto.setPatientCode(p.getPatientCode());
        dto.setFullName(p.getFullName());
        dto.setDateOfBirth(p.getDateOfBirth());
        dto.setGender(p.getGender());
        dto.setBloodGroup(p.getBloodGroup());
        dto.setPhone(p.getPhone());
        dto.setEmail(p.getEmail());
        dto.setAddress(p.getAddress());
        dto.setEmergencyContact(p.getEmergencyContact());
        dto.setAllergies(p.getAllergies());
        dto.setChronicConditions(p.getChronicConditions());
        return dto;
    }

    private MedicalRecordDto toRecordDto(MedicalRecord r) {
        MedicalRecordDto dto = new MedicalRecordDto();
        dto.setId(r.getId());
        dto.setPatientProfileId(r.getPatientProfile().getId());
        dto.setPatientName(r.getPatientProfile().getFullName());
        dto.setPatientCode(r.getPatientProfile().getPatientCode());
        if (r.getDoctor() != null) {
            dto.setDoctorId(r.getDoctor().getId());
            dto.setDoctorName(r.getDoctor().getFullName());
        }
        dto.setRecordType(r.getRecordType());
        dto.setTitle(r.getTitle());
        dto.setDiagnosis(r.getDiagnosis());
        dto.setPrescriptionDetails(r.getPrescriptionDetails());
        dto.setDoctorNotes(r.getDoctorNotes());
        dto.setRecordDate(r.getRecordDate());
        dto.setCreatedByUsername(r.getCreatedByUsername());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setDocuments(medicalDocumentRepository.findByMedicalRecordIdOrderByUploadedAtDesc(r.getId())
                .stream().map(this::toDocDto).collect(Collectors.toList()));
        return dto;
    }

    private MedicalDocumentDto toDocDto(MedicalDocument d) {
        MedicalDocumentDto dto = new MedicalDocumentDto();
        dto.setId(d.getId());
        dto.setFileName(d.getFileName());
        dto.setContentType(d.getContentType());
        dto.setFileSize(d.getFileSize());
        dto.setUploadedBy(d.getUploadedBy());
        dto.setUploadedAt(d.getUploadedAt());
        return dto;
    }
}
