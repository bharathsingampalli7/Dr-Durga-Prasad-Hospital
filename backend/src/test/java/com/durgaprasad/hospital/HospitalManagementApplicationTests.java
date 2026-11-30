package com.durgaprasad.hospital;

import com.durgaprasad.hospital.dto.HospitalDtos.HospitalProfileDto;
import com.durgaprasad.hospital.entity.Department;
import com.durgaprasad.hospital.entity.Facility;
import com.durgaprasad.hospital.repository.DepartmentRepository;
import com.durgaprasad.hospital.repository.FacilityRepository;
import com.durgaprasad.hospital.repository.HospitalProfileRepository;
import com.durgaprasad.hospital.service.HospitalManagementService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class HospitalManagementApplicationTests {

    @Autowired
    private HospitalManagementService hospitalService;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private FacilityRepository facilityRepository;

    @Autowired
    private HospitalProfileRepository hospitalProfileRepository;

    @Test
    @DisplayName("Context loads and verified hospital profile exists")
    void verifyHospitalProfile() {
        HospitalProfileDto profile = hospitalService.getHospitalProfile();
        assertNotNull(profile, "Hospital profile must not be null");
        assertEquals("Dr. Durga Prasad Hospital", profile.getHospitalName());
        assertEquals("Multi-speciality", profile.getHospitalType());
        assertTrue(profile.getLocationAddress().contains("Near Udipi Hotel, Tuni Mandal"));
        assertEquals("Manual registers", profile.getExistingRecordsType());
    }

    @Test
    @DisplayName("Verify exactly 10 initial departments are seeded and active")
    void verifyInitialDepartments() {
        List<Department> departments = hospitalService.getPublicDepartments();
        assertNotNull(departments);
        assertEquals(10, departments.size(), "Should have exactly 10 initial departments");

        List<String> names = departments.stream().map(Department::getName).toList();
        assertTrue(names.contains("General Medicine"));
        assertTrue(names.contains("Cardiology"));
        assertTrue(names.contains("Orthopedics"));
        assertTrue(names.contains("Neurology"));
        assertTrue(names.contains("Gynecology"));
        assertTrue(names.contains("General Surgery"));
        assertTrue(names.contains("Pediatrics"));
        assertTrue(names.contains("Dermatology"));
        assertTrue(names.contains("ENT"));
        assertTrue(names.contains("Other"));
    }

    @Test
    @DisplayName("Verify exactly 6 initial facilities are configured categories pending confirmation")
    void verifyInitialFacilities() {
        List<Facility> facilities = hospitalService.getAllFacilities();
        assertNotNull(facilities);
        assertEquals(6, facilities.size(), "Should have exactly 6 initial facilities");

        for (Facility facility : facilities) {
            assertTrue(facility.isConfiguredCategory(), "Initial facility must be marked as configured category");
            assertFalse(facility.isConfirmedOperational(), "Facility should not be claimed operational without confirmation");
            assertEquals("PENDING_VERIFICATION", facility.getOperationalStatus());
        }
    }

    @Autowired
    private org.springframework.security.authentication.AuthenticationManager authenticationManager;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private com.durgaprasad.hospital.repository.UserRepository userRepository;

    @Test
    @DisplayName("Verify admin login authentication and BCrypt password match")
    void verifyAdminAuthentication() {
        var userOpt = userRepository.findByUsername("admin");
        assertTrue(userOpt.isPresent(), "Admin user must exist");
        var user = userOpt.get();
        boolean matches = passwordEncoder.matches("Admin@DurgaPrasad2026!", user.getPasswordHash());
        assertTrue(matches, "Password must match Admin@DurgaPrasad2026!");
        
        var auth = authenticationManager.authenticate(
                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken("admin", "Admin@DurgaPrasad2026!")
        );
        assertNotNull(auth);
        assertTrue(auth.isAuthenticated());
    }
}
