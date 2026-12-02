package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.PatientProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientProfileRepository extends JpaRepository<PatientProfile, Long> {
    Optional<PatientProfile> findByUserId(Long userId);
    Optional<PatientProfile> findByPatientCode(String patientCode);
    List<PatientProfile> findByFullNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrPatientCodeContainingIgnoreCase(
            String fullName, String phone, String patientCode);
}
