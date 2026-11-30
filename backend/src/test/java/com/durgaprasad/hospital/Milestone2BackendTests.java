package com.durgaprasad.hospital;

import com.durgaprasad.hospital.dto.DoctorDtos.*;
import com.durgaprasad.hospital.dto.HospitalDtos.*;
import com.durgaprasad.hospital.entity.PresenceStatus;
import com.durgaprasad.hospital.service.DoctorService;
import com.durgaprasad.hospital.service.HospitalManagementService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class Milestone2BackendTests {

    @Autowired
    private HospitalManagementService hospitalService;

    @Autowired
    private DoctorService doctorService;

    @Test
    @DisplayName("Verify V3 Migration: Landmark spelling corrected to Udipi Hotel")
    void testLandmarkCorrection() {
        HospitalProfileDto profile = hospitalService.getHospitalProfile();
        assertNotNull(profile);
        assertEquals("Near Udipi Hotel", profile.getLandmark(), "Landmark must be corrected to 'Near Udipi Hotel'");
        assertTrue(profile.getLocationAddress().contains("Near Udipi Hotel"), "Address must contain 'Near Udipi Hotel'");
        assertFalse(profile.getLocationAddress().contains("Udupi"), "Must not contain misspelled 'Udupi'");
    }

    @Test
    @DisplayName("Verify Location API returns unverified coordinates by default and valid directions URLs")
    void testHospitalLocationApi() {
        LocationResponseDto location = hospitalService.getHospitalLocation();
        assertNotNull(location);
        assertNotNull(location.getDirectionsUrl());
        assertNotNull(location.getGoogleMapsUrl());
        assertTrue(location.getDirectionsUrl().contains("Near+Udipi+Hotel"));
        assertFalse(location.isCoordinatesVerified(), "Coordinates must not be marked verified without admin configuration");

        // Test admin updating coordinates
        UpdateLocationRequest updateReq = new UpdateLocationRequest();
        updateReq.setLatitude(17.3570);
        updateReq.setLongitude(82.5510);
        updateReq.setCoordinatesVerified(true);
        LocationResponseDto updated = hospitalService.updateHospitalLocation(updateReq, null);

        assertTrue(updated.isCoordinatesVerified());
        assertEquals(17.3570, updated.getLatitude());
        assertEquals(82.5510, updated.getLongitude());
    }

    @Test
    @DisplayName("Verify Doctor Management: Creation, presence tracking, and schedule conflict prevention")
    void testDoctorAndScheduleManagement() {
        // 1. Create a doctor
        CreateDoctorRequest createReq = new CreateDoctorRequest();
        createReq.setFullName("Dr. Test Specialist");
        createReq.setSpeciality("Cardiology");
        createReq.setQualifications("MBBS, MD (Cardiology)");
        createReq.setDescription("Consultant Interventional Cardiologist");
        createReq.setActive(true);
        createReq.setPresenceStatus(PresenceStatus.NOT_CONFIRMED);

        DoctorResponseDto doctor = doctorService.createDoctor(createReq, null);
        assertNotNull(doctor.getId());
        assertEquals("Dr. Test Specialist", doctor.getFullName());
        assertEquals(PresenceStatus.NOT_CONFIRMED, doctor.getPresenceStatus());

        // 2. Add first consultation session (e.g. Monday morning 09:00 - 12:00)
        ScheduleRequest session1 = new ScheduleRequest();
        session1.setDayOfWeek("MONDAY");
        session1.setSessionName("Morning OPD");
        session1.setStartTime(LocalTime.of(9, 0));
        session1.setEndTime(LocalTime.of(12, 0));
        session1.setRoomOrCabin("OPD-1");
        ScheduleDto s1 = doctorService.addSchedule(doctor.getId(), session1, null);
        assertNotNull(s1.getId());

        // 3. Add second non-overlapping session on Monday (e.g. evening 16:00 - 19:00)
        ScheduleRequest session2 = new ScheduleRequest();
        session2.setDayOfWeek("MONDAY");
        session2.setSessionName("Evening OPD");
        session2.setStartTime(LocalTime.of(16, 0));
        session2.setEndTime(LocalTime.of(19, 0));
        session2.setRoomOrCabin("OPD-1");
        ScheduleDto s2 = doctorService.addSchedule(doctor.getId(), session2, null);
        assertNotNull(s2.getId());

        // 4. Overlap rejection: Attempting overlapping session (10:00 - 13:00) on Monday must fail
        ScheduleRequest overlappingSession = new ScheduleRequest();
        overlappingSession.setDayOfWeek("MONDAY");
        overlappingSession.setSessionName("Conflicting OPD");
        overlappingSession.setStartTime(LocalTime.of(10, 0));
        overlappingSession.setEndTime(LocalTime.of(13, 0));

        assertThrows(IllegalArgumentException.class, () -> {
            doctorService.addSchedule(doctor.getId(), overlappingSession, null);
        }, "Overlapping schedule on the same day must be rejected");

        // 5. Update presence
        UpdatePresenceRequest presenceReq = new UpdatePresenceRequest();
        presenceReq.setPresenceStatus(PresenceStatus.AVAILABLE_NOW);
        presenceReq.setNotes("Doctor physically present at OPD-1");
        DoctorResponseDto presenceUpdated = doctorService.updatePresence(doctor.getId(), presenceReq, null);
        assertEquals(PresenceStatus.AVAILABLE_NOW, presenceUpdated.getPresenceStatus());
        assertEquals("Doctor physically present at OPD-1", presenceUpdated.getPresenceNotes());

        // 6. Mark leave
        LeaveRequest leaveReq = new LeaveRequest();
        leaveReq.setStartDate(LocalDate.now());
        leaveReq.setEndDate(LocalDate.now().plusDays(2));
        leaveReq.setReason("Attending Medical Conference");
        doctorService.markLeave(doctor.getId(), leaveReq, null);

        // Fetching doctor info should reflect ON_LEAVE
        DoctorResponseDto onLeaveDoctor = doctorService.getDoctorById(doctor.getId());
        assertEquals(PresenceStatus.ON_LEAVE, onLeaveDoctor.getPresenceStatus());
    }

    @Test
    @DisplayName("Verify Public Directory filtering and empty state handling")
    void testPublicDoctorDirectory() {
        // Without doctors, public directory returns empty list
        List<DoctorResponseDto> publicList = doctorService.getPublicDoctors("All", null);
        assertNotNull(publicList);

        // Create active doctor
        CreateDoctorRequest createReq = new CreateDoctorRequest();
        createReq.setFullName("Dr. Neurologist Expert");
        createReq.setSpeciality("Neurology");
        createReq.setQualifications("MBBS, DM (Neurology)");
        createReq.setActive(true);
        doctorService.createDoctor(createReq, null);

        // Search by speciality
        List<DoctorResponseDto> neuroDocs = doctorService.getPublicDoctors("Neurology", null);
        assertFalse(neuroDocs.isEmpty());
        assertEquals("Neurology", neuroDocs.get(0).getSpeciality());

        // Search by non-existent speciality
        List<DoctorResponseDto> orthoDocs = doctorService.getPublicDoctors("Orthopedics", null);
        assertTrue(orthoDocs.isEmpty(), "Unrepresented speciality must return empty list");
    }
}
