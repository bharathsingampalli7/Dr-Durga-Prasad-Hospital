package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.dto.BedManagementDtos.*;
import com.durgaprasad.hospital.entity.*;
import com.durgaprasad.hospital.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BedManagementService {

    private final WardRepository wardRepository;
    private final BedRepository bedRepository;
    private final BedAssignmentRepository assignmentRepository;
    private final AuditService auditService;

    public BedManagementService(
            WardRepository wardRepository,
            BedRepository bedRepository,
            BedAssignmentRepository assignmentRepository,
            AuditService auditService
    ) {
        this.wardRepository = wardRepository;
        this.bedRepository = bedRepository;
        this.assignmentRepository = assignmentRepository;
        this.auditService = auditService;
    }

    // ================= WARD MANAGEMENT =================
    @Transactional(readOnly = true)
    public List<WardDto> getAllWards() {
        List<Ward> wards = wardRepository.findAllByOrderByWardNameAsc();
        return wards.stream().map(this::mapWardToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WardDto> getActiveWards() {
        List<Ward> wards = wardRepository.findByActiveTrueOrderByWardNameAsc();
        return wards.stream().map(this::mapWardToDto).collect(Collectors.toList());
    }

    @Transactional
    public WardDto createWard(CreateWardRequest req, HttpServletRequest request) {
        if (wardRepository.existsByWardNameIgnoreCase(req.getWardName().trim())) {
            throw new IllegalArgumentException("Ward with name '" + req.getWardName().trim() + "' already exists");
        }

        Ward ward = new Ward();
        ward.setWardName(req.getWardName().trim());
        ward.setWardType(req.getWardType().trim());
        ward.setFloorOrLocation(req.getFloorOrLocation());
        ward.setDescription(req.getDescription());
        ward.setActive(req.isActive());

        Ward saved = wardRepository.save(ward);
        auditService.logAction("CREATE_WARD", "Ward", saved.getId().toString(),
                "Created ward: " + saved.getWardName() + " (" + saved.getWardType() + ")", request);
        return mapWardToDto(saved);
    }

    @Transactional
    public WardDto updateWard(Long wardId, CreateWardRequest req, HttpServletRequest request) {
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new IllegalArgumentException("Ward not found: " + wardId));

        if (!ward.getWardName().equalsIgnoreCase(req.getWardName().trim())
                && wardRepository.existsByWardNameIgnoreCase(req.getWardName().trim())) {
            throw new IllegalArgumentException("Ward with name '" + req.getWardName().trim() + "' already exists");
        }

        ward.setWardName(req.getWardName().trim());
        ward.setWardType(req.getWardType().trim());
        ward.setFloorOrLocation(req.getFloorOrLocation());
        ward.setDescription(req.getDescription());
        ward.setActive(req.isActive());

        Ward saved = wardRepository.save(ward);
        auditService.logAction("UPDATE_WARD", "Ward", saved.getId().toString(),
                "Updated ward: " + saved.getWardName(), request);
        return mapWardToDto(saved);
    }

    @Transactional
    public void deleteWard(Long wardId, HttpServletRequest request) {
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new IllegalArgumentException("Ward not found: " + wardId));

        List<Bed> beds = bedRepository.findByWardIdOrderByBedNumberAsc(wardId);
        boolean hasOccupied = beds.stream().anyMatch(b -> b.getStatus() == BedStatus.OCCUPIED);
        if (hasOccupied) {
            throw new IllegalStateException("Cannot delete ward '" + ward.getWardName() + "' because it contains currently occupied beds. Discharge patients first.");
        }

        // Delete associated beds
        for (Bed b : beds) {
            bedRepository.delete(b);
        }
        wardRepository.delete(ward);
        auditService.logAction("DELETE_WARD", "Ward", wardId.toString(),
                "Deleted ward: " + ward.getWardName() + " and its " + beds.size() + " beds", request);
    }

    // ================= INDIVIDUAL BED MANAGEMENT =================
    @Transactional(readOnly = true)
    public List<BedDto> getBedsByWard(Long wardId) {
        return bedRepository.findByWardIdOrderByBedNumberAsc(wardId).stream()
                .map(this::mapBedToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BedDto> getAllBeds() {
        return bedRepository.findAll().stream()
                .map(this::mapBedToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BedDto createBed(CreateBedRequest req, HttpServletRequest request) {
        Ward ward = wardRepository.findById(req.getWardId())
                .orElseThrow(() -> new IllegalArgumentException("Ward not found: " + req.getWardId()));

        String trimmedNumber = req.getBedNumber().trim();
        if (bedRepository.existsByWardIdAndBedNumberIgnoreCase(ward.getId(), trimmedNumber)) {
            throw new IllegalArgumentException(String.format(
                    "Bed number '%s' already exists in ward '%s'. Duplicate bed numbers within the same ward are prohibited.",
                    trimmedNumber, ward.getWardName()
            ));
        }

        Bed bed = new Bed();
        bed.setWard(ward);
        bed.setBedNumber(trimmedNumber);
        bed.setBedCategory(req.getBedCategory().trim());
        bed.setStatus(req.getStatus() != null ? req.getStatus() : BedStatus.AVAILABLE);
        bed.setNotes(req.getNotes());
        bed.setActive(req.isActive());

        Bed saved = bedRepository.save(bed);
        auditService.logAction("CREATE_BED", "Bed", saved.getId().toString(),
                "Created bed " + saved.getBedNumber() + " in " + ward.getWardName() + " (Category: " + saved.getBedCategory() + ")", request);
        return mapBedToDto(saved);
    }

    @Transactional
    public BedDto updateBed(Long bedId, CreateBedRequest req, HttpServletRequest request) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException("Bed not found: " + bedId));

        Ward ward = wardRepository.findById(req.getWardId())
                .orElseThrow(() -> new IllegalArgumentException("Ward not found: " + req.getWardId()));

        String trimmedNumber = req.getBedNumber().trim();
        if (!bed.getBedNumber().equalsIgnoreCase(trimmedNumber) || !bed.getWard().getId().equals(ward.getId())) {
            if (bedRepository.existsByWardIdAndBedNumberIgnoreCase(ward.getId(), trimmedNumber)) {
                throw new IllegalArgumentException(String.format(
                        "Bed number '%s' already exists in ward '%s'. Duplicate bed numbers within the same ward are prohibited.",
                        trimmedNumber, ward.getWardName()
                ));
            }
        }

        bed.setWard(ward);
        bed.setBedNumber(trimmedNumber);
        bed.setBedCategory(req.getBedCategory().trim());
        if (req.getStatus() != null) {
            if (req.getStatus() == BedStatus.AVAILABLE && bed.getStatus() == BedStatus.OCCUPIED) {
                Optional<BedAssignment> activeAssignment = assignmentRepository.findByBedIdAndStatus(bedId, "ACTIVE");
                if (activeAssignment.isPresent()) {
                    throw new IllegalStateException("Cannot change status to AVAILABLE while active admission exists. Discharge patient first.");
                }
            }
            bed.setStatus(req.getStatus());
        }
        bed.setNotes(req.getNotes());
        bed.setActive(req.isActive());

        Bed saved = bedRepository.save(bed);
        auditService.logAction("UPDATE_BED", "Bed", saved.getId().toString(),
                "Updated bed " + saved.getBedNumber() + " in " + ward.getWardName(), request);
        return mapBedToDto(saved);
    }

    @Transactional
    public void deleteBed(Long bedId, HttpServletRequest request) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException("Bed not found: " + bedId));

        if (bed.getStatus() == BedStatus.OCCUPIED) {
            throw new IllegalStateException("Cannot delete bed " + bed.getBedNumber() + " because it is currently occupied. Discharge patient first.");
        }

        bedRepository.delete(bed);
        auditService.logAction("DELETE_BED", "Bed", bedId.toString(),
                "Deleted bed " + bed.getBedNumber() + " from ward " + bed.getWard().getWardName(), request);
    }

    @Transactional
    public BedDto updateBedStatus(Long bedId, UpdateBedStatusRequest req, HttpServletRequest request) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException("Bed not found: " + bedId));

        // If trying to set to AVAILABLE but has an ACTIVE assignment, reject
        if (req.getStatus() == BedStatus.AVAILABLE) {
            Optional<BedAssignment> activeAssignment = assignmentRepository.findByBedIdAndStatus(bedId, "ACTIVE");
            if (activeAssignment.isPresent()) {
                throw new IllegalStateException("Cannot mark bed as AVAILABLE while an active patient admission exists. Discharge patient first.");
            }
        }

        BedStatus oldStatus = bed.getStatus();
        bed.setStatus(req.getStatus());
        if (req.getNotes() != null) {
            bed.setNotes(req.getNotes());
        }

        Bed saved = bedRepository.save(bed);
        auditService.logAction("UPDATE_BED_STATUS", "Bed", saved.getId().toString(),
                "Changed bed " + saved.getBedNumber() + " status from " + oldStatus + " to " + req.getStatus(), request);
        return mapBedToDto(saved);
    }

    // ================= SECURE ADMISSION & DISCHARGE (TRANSACTIONAL & CONCURRENCY PROTECTED) =================
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public BedAssignmentDto admitPatient(AdmissionRequest req, HttpServletRequest request) {
        Bed bed = bedRepository.findById(req.getBedId())
                .orElseThrow(() -> new IllegalArgumentException("Bed not found: " + req.getBedId()));

        if (!bed.isActive()) {
            throw new IllegalStateException("Bed " + bed.getBedNumber() + " is currently inactive and cannot accept admissions.");
        }

        // Prevent assigning an occupied, reserved, or maintenance bed
        if (bed.getStatus() != BedStatus.AVAILABLE) {
            throw new IllegalStateException(String.format(
                    "Bed %s is currently %s and cannot accept a new admission.",
                    bed.getBedNumber(), bed.getStatus()
            ));
        }

        // Concurrency guard: check for existing active assignment
        Optional<BedAssignment> existingActive = assignmentRepository.findByBedIdAndStatus(bed.getId(), "ACTIVE");
        if (existingActive.isPresent()) {
            throw new IllegalStateException(String.format(
                    "Bed %s already has an active admission (Patient ID: %s). Simultaneous active assignments are strictly prohibited.",
                    bed.getBedNumber(), existingActive.get().getPatientIdentifier()
            ));
        }

        String username = getCurrentUsername();

        BedAssignment assignment = new BedAssignment();
        assignment.setBed(bed);
        assignment.setPatientIdentifier(req.getPatientIdentifier().trim());
        assignment.setPatientName(req.getPatientName() != null ? req.getPatientName().trim() : null);
        assignment.setContactNumber(req.getContactNumber());
        assignment.setAssignedByUsername(username);
        assignment.setAdmissionTimestamp(OffsetDateTime.now());
        assignment.setStatus("ACTIVE");
        assignment.setNotes(req.getNotes());

        BedAssignment savedAssignment = assignmentRepository.save(assignment);

        // Update bed status to OCCUPIED
        bed.setStatus(BedStatus.OCCUPIED);
        bedRepository.save(bed);

        auditService.logAction("ADMIT_PATIENT", "BedAssignment", savedAssignment.getId().toString(),
                "Admitted patient identifier " + savedAssignment.getPatientIdentifier() + " to bed " + bed.getBedNumber() + " in ward " + bed.getWard().getWardName(), request);

        return mapAssignmentToDto(savedAssignment);
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public BedAssignmentDto dischargePatient(Long assignmentId, DischargeRequest req, HttpServletRequest request) {
        BedAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new IllegalArgumentException("Admission record not found: " + assignmentId));

        if (!"ACTIVE".equalsIgnoreCase(assignment.getStatus())) {
            throw new IllegalStateException("Admission is already discharged or inactive.");
        }

        String username = getCurrentUsername();
        assignment.setStatus("DISCHARGED");
        assignment.setDischargeTimestamp(OffsetDateTime.now());
        assignment.setDischargedByUsername(username);
        if (req != null && req.getNotes() != null) {
            String combined = (assignment.getNotes() != null ? assignment.getNotes() + " | Discharge notes: " : "Discharge notes: ") + req.getNotes();
            assignment.setNotes(combined);
        }

        BedAssignment savedAssignment = assignmentRepository.save(assignment);

        // Bed is now available
        Bed bed = assignment.getBed();
        bed.setStatus(BedStatus.AVAILABLE);
        bedRepository.save(bed);

        auditService.logAction("DISCHARGE_PATIENT", "BedAssignment", savedAssignment.getId().toString(),
                "Discharged patient " + savedAssignment.getPatientIdentifier() + " from bed " + bed.getBedNumber(), request);

        return mapAssignmentToDto(savedAssignment);
    }

    @Transactional(readOnly = true)
    public List<BedAssignmentDto> getBedAssignmentHistory(Long bedId) {
        return assignmentRepository.findByBedIdOrderByAdmissionTimestampDesc(bedId).stream()
                .map(this::mapAssignmentToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BedAssignmentDto> getAllRecentAssignments() {
        return assignmentRepository.findTop100ByOrderByAdmissionTimestampDesc().stream()
                .map(this::mapAssignmentToDto)
                .collect(Collectors.toList());
    }

    // ================= PUBLIC AGGREGATED BED AVAILABILITY =================
    @Transactional(readOnly = true)
    public List<PublicBedAvailabilityDto> getPublicAggregatedAvailability() {
        List<Ward> activeWards = wardRepository.findByActiveTrueOrderByWardNameAsc();
        List<PublicBedAvailabilityDto> list = new ArrayList<>();

        for (Ward ward : activeWards) {
            List<Bed> beds = bedRepository.findActiveBedsInWard(ward.getId());
            if (beds.isEmpty()) continue;

            // Group by bed category within ward
            Map<String, List<Bed>> byCategory = beds.stream()
                    .collect(Collectors.groupingBy(Bed::getBedCategory));

            for (Map.Entry<String, List<Bed>> entry : byCategory.entrySet()) {
                String category = entry.getKey();
                List<Bed> categoryBeds = entry.getValue();

                int total = categoryBeds.size();
                int available = (int) categoryBeds.stream().filter(b -> b.getStatus() == BedStatus.AVAILABLE).count();
                int occupied = (int) categoryBeds.stream().filter(b -> b.getStatus() == BedStatus.OCCUPIED).count();
                int maintenance = (int) categoryBeds.stream().filter(b -> b.getStatus() == BedStatus.MAINTENANCE || b.getStatus() == BedStatus.OUT_OF_SERVICE).count();

                OffsetDateTime latestUpdate = categoryBeds.stream()
                        .map(Bed::getUpdatedAt)
                        .max(Comparator.naturalOrder())
                        .orElse(OffsetDateTime.now());

                list.add(new PublicBedAvailabilityDto(
                        ward.getWardName() + " (" + ward.getWardType() + ")",
                        category,
                        total,
                        available,
                        occupied,
                        maintenance,
                        latestUpdate
                ));
            }
        }
        return list;
    }

    // ================= MAPPING HELPERS =================
    private WardDto mapWardToDto(Ward ward) {
        List<Bed> beds = bedRepository.findByWardIdOrderByBedNumberAsc(ward.getId());
        WardDto dto = new WardDto();
        dto.setId(ward.getId());
        dto.setWardName(ward.getWardName());
        dto.setWardType(ward.getWardType());
        dto.setFloorOrLocation(ward.getFloorOrLocation());
        dto.setDescription(ward.getDescription());
        dto.setActive(ward.isActive());

        dto.setTotalBeds(beds.size());
        dto.setAvailableBeds((int) beds.stream().filter(b -> b.getStatus() == BedStatus.AVAILABLE).count());
        dto.setOccupiedBeds((int) beds.stream().filter(b -> b.getStatus() == BedStatus.OCCUPIED).count());
        dto.setReservedBeds((int) beds.stream().filter(b -> b.getStatus() == BedStatus.RESERVED).count());
        dto.setMaintenanceBeds((int) beds.stream().filter(b -> b.getStatus() == BedStatus.MAINTENANCE || b.getStatus() == BedStatus.OUT_OF_SERVICE).count());
        return dto;
    }

    private BedDto mapBedToDto(Bed bed) {
        BedDto dto = new BedDto();
        dto.setId(bed.getId());
        dto.setBedNumber(bed.getBedNumber());
        dto.setWardId(bed.getWard().getId());
        dto.setWardName(bed.getWard().getWardName());
        dto.setWardType(bed.getWard().getWardType());
        dto.setBedCategory(bed.getBedCategory());
        dto.setStatus(bed.getStatus());
        dto.setNotes(bed.getNotes());
        dto.setActive(bed.isActive());
        dto.setVersion(bed.getVersion());
        dto.setUpdatedAt(bed.getUpdatedAt());

        if (bed.getStatus() == BedStatus.OCCUPIED) {
            assignmentRepository.findByBedIdAndStatus(bed.getId(), "ACTIVE")
                    .ifPresent(a -> dto.setCurrentAdmissionReference(a.getPatientIdentifier()));
        }
        return dto;
    }

    private BedAssignmentDto mapAssignmentToDto(BedAssignment a) {
        BedAssignmentDto dto = new BedAssignmentDto();
        dto.setId(a.getId());
        dto.setBedId(a.getBed().getId());
        dto.setBedNumber(a.getBed().getBedNumber());
        dto.setWardName(a.getBed().getWard().getWardName());
        dto.setPatientIdentifier(a.getPatientIdentifier());
        dto.setPatientName(a.getPatientName());
        dto.setContactNumber(a.getContactNumber());
        dto.setAssignedByUsername(a.getAssignedByUsername());
        dto.setDischargedByUsername(a.getDischargedByUsername());
        dto.setAdmissionTimestamp(a.getAdmissionTimestamp());
        dto.setDischargeTimestamp(a.getDischargeTimestamp());
        dto.setStatus(a.getStatus());
        dto.setNotes(a.getNotes());
        return dto;
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            return auth.getName();
        }
        return "SYSTEM";
    }
}
