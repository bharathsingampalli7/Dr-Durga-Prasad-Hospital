package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.MedicalRecordAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalRecordAuditLogRepository extends JpaRepository<MedicalRecordAuditLog, Long> {
    List<MedicalRecordAuditLog> findTop100ByOrderByCreatedAtDesc();
    List<MedicalRecordAuditLog> findByPatientProfileIdOrderByCreatedAtDesc(Long patientProfileId);
}
