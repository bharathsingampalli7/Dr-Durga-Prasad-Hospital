package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.BedAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BedAssignmentRepository extends JpaRepository<BedAssignment, Long> {
    Optional<BedAssignment> findByBedIdAndStatus(Long bedId, String status);
    List<BedAssignment> findByBedIdOrderByAdmissionTimestampDesc(Long bedId);
    List<BedAssignment> findByStatusOrderByAdmissionTimestampDesc(String status);
    List<BedAssignment> findTop100ByOrderByAdmissionTimestampDesc();

    @Query("SELECT a FROM BedAssignment a WHERE a.patientIdentifier = :patientId ORDER BY a.admissionTimestamp DESC")
    List<BedAssignment> findByPatientIdentifier(@Param("patientId") String patientId);
}
