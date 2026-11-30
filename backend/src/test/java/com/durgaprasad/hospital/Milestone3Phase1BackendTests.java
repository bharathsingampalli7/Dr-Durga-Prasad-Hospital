package com.durgaprasad.hospital;

import com.durgaprasad.hospital.dto.BedManagementDtos.*;
import com.durgaprasad.hospital.entity.BedStatus;
import com.durgaprasad.hospital.service.BedManagementService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class Milestone3Phase1BackendTests {

    @Autowired
    private BedManagementService bedService;

    @Test
    @DisplayName("Verify Ward Creation and Retrieval")
    void testWardCreation() {
        CreateWardRequest wardReq = new CreateWardRequest();
        wardReq.setWardName("Intensive Cardiac Care Ward (ICCU)");
        wardReq.setWardType("ICU");
        wardReq.setFloorOrLocation("2nd Floor, Wing B");
        wardReq.setDescription("Critical care units with cardiac monitors");
        wardReq.setActive(true);

        WardDto created = bedService.createWard(wardReq, null);
        assertNotNull(created.getId());
        assertEquals("Intensive Cardiac Care Ward (ICCU)", created.getWardName());
        assertEquals("ICU", created.getWardType());
        assertEquals(0, created.getTotalBeds());

        // Test duplicate ward prevention
        assertThrows(IllegalArgumentException.class, () -> {
            bedService.createWard(wardReq, null);
        }, "Duplicate ward name must be rejected");
    }

    @Test
    @DisplayName("Verify Bed Creation, Status Updates, and Duplicate Bed Prevention in same Ward")
    void testBedCreationAndDuplicatePrevention() {
        // 1. Create a Ward
        CreateWardRequest wardReq = new CreateWardRequest();
        wardReq.setWardName("Female General Medical Ward");
        wardReq.setWardType("General Ward");
        wardReq.setFloorOrLocation("Ground Floor");
        WardDto ward = bedService.createWard(wardReq, null);

        // 2. Add bed 101
        CreateBedRequest bedReq1 = new CreateBedRequest();
        bedReq1.setWardId(ward.getId());
        bedReq1.setBedNumber("BED-101");
        bedReq1.setBedCategory("Standard");
        bedReq1.setStatus(BedStatus.AVAILABLE);

        BedDto b1 = bedService.createBed(bedReq1, null);
        assertNotNull(b1.getId());
        assertEquals("BED-101", b1.getBedNumber());
        assertEquals(BedStatus.AVAILABLE, b1.getStatus());

        // 3. Attempting to add duplicate BED-101 in the same ward must fail
        assertThrows(IllegalArgumentException.class, () -> {
            bedService.createBed(bedReq1, null);
        }, "Duplicate bed number within the same ward must be rejected");

        // 4. Update status to MAINTENANCE
        UpdateBedStatusRequest statusReq = new UpdateBedStatusRequest();
        statusReq.setStatus(BedStatus.MAINTENANCE);
        statusReq.setNotes("Scheduled bed sanitization and inspection");
        BedDto updated = bedService.updateBedStatus(b1.getId(), statusReq, null);
        assertEquals(BedStatus.MAINTENANCE, updated.getStatus());
        assertEquals("Scheduled bed sanitization and inspection", updated.getNotes());
    }

    @Test
    @DisplayName("Verify Admission & Discharge: Successful flow, unavailable bed rejection, and concurrent assignment prevention")
    void testAdmissionAndDischargeWorkflow() {
        // 1. Setup Ward and Bed
        CreateWardRequest wardReq = new CreateWardRequest();
        wardReq.setWardName("Emergency Recovery Ward");
        wardReq.setWardType("Emergency Observation");
        WardDto ward = bedService.createWard(wardReq, null);

        CreateBedRequest bedReq = new CreateBedRequest();
        bedReq.setWardId(ward.getId());
        bedReq.setBedNumber("ER-BED-01");
        bedReq.setBedCategory("Critical Emergency");
        bedReq.setStatus(BedStatus.AVAILABLE);
        BedDto bed = bedService.createBed(bedReq, null);

        // 2. Admit patient successfully
        AdmissionRequest admitReq = new AdmissionRequest();
        admitReq.setBedId(bed.getId());
        admitReq.setPatientIdentifier("ADM-2026-9001");
        admitReq.setPatientName("Confidential Patient Name");
        admitReq.setContactNumber("9876543210");
        admitReq.setNotes("Acute observation admission");

        BedAssignmentDto assignment = bedService.admitPatient(admitReq, null);
        assertNotNull(assignment.getId());
        assertEquals("ACTIVE", assignment.getStatus());
        assertEquals("ADM-2026-9001", assignment.getPatientIdentifier());

        // Bed status must now automatically be OCCUPIED
        List<BedDto> wardBeds = bedService.getBedsByWard(ward.getId());
        assertEquals(BedStatus.OCCUPIED, wardBeds.get(0).getStatus());

        // 3. Attempting to admit another patient to the same occupied bed must be rejected
        AdmissionRequest secondAdmit = new AdmissionRequest();
        secondAdmit.setBedId(bed.getId());
        secondAdmit.setPatientIdentifier("ADM-2026-9002");
        assertThrows(IllegalStateException.class, () -> {
            bedService.admitPatient(secondAdmit, null);
        }, "Assigning an already occupied bed must be rejected");

        // 4. Discharge patient
        DischargeRequest dischargeReq = new DischargeRequest();
        dischargeReq.setNotes("Patient stabilized and discharged in healthy condition");
        BedAssignmentDto discharged = bedService.dischargePatient(assignment.getId(), dischargeReq, null);
        assertEquals("DISCHARGED", discharged.getStatus());
        assertNotNull(discharged.getDischargeTimestamp());

        // Bed must now be AVAILABLE again
        List<BedDto> wardBedsAfterDischarge = bedService.getBedsByWard(ward.getId());
        assertEquals(BedStatus.AVAILABLE, wardBedsAfterDischarge.get(0).getStatus());

        // 5. Check Assignment History
        List<BedAssignmentDto> history = bedService.getBedAssignmentHistory(bed.getId());
        assertFalse(history.isEmpty());
        assertEquals("ADM-2026-9001", history.get(0).getPatientIdentifier());
    }

    @Test
    @DisplayName("Verify Public Aggregated Bed Availability: Purely aggregated, zero patient exposure")
    void testPublicAggregatedBedAvailability() {
        // Setup ward with beds
        CreateWardRequest wardReq = new CreateWardRequest();
        wardReq.setWardName("Pediatric Care Unit");
        wardReq.setWardType("PICU");
        WardDto ward = bedService.createWard(wardReq, null);

        CreateBedRequest bed1 = new CreateBedRequest();
        bed1.setWardId(ward.getId());
        bed1.setBedNumber("PICU-01");
        bed1.setBedCategory("Pediatric Intensive");
        bed1.setStatus(BedStatus.AVAILABLE);
        bedService.createBed(bed1, null);

        CreateBedRequest bed2 = new CreateBedRequest();
        bed2.setWardId(ward.getId());
        bed2.setBedNumber("PICU-02");
        bed2.setBedCategory("Pediatric Intensive");
        bed2.setStatus(BedStatus.MAINTENANCE);
        bedService.createBed(bed2, null);

        // Fetch public aggregates
        List<PublicBedAvailabilityDto> aggregates = bedService.getPublicAggregatedAvailability();
        assertNotNull(aggregates);
        assertFalse(aggregates.isEmpty());

        PublicBedAvailabilityDto picuSummary = aggregates.stream()
                .filter(a -> a.getWardName().contains("Pediatric Care Unit"))
                .findFirst()
                .orElse(null);

        assertNotNull(picuSummary);
        assertEquals(2, picuSummary.getTotalBeds());
        assertEquals(1, picuSummary.getAvailableBeds());
        assertEquals(0, picuSummary.getOccupiedBeds());
        assertEquals(1, picuSummary.getMaintenanceBeds());
        assertTrue(picuSummary.getNotice().contains("Availability is subject to confirmation by hospital staff"));
    }
}
