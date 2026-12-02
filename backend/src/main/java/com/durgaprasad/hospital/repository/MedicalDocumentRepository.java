package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.MedicalDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalDocumentRepository extends JpaRepository<MedicalDocument, Long> {
    List<MedicalDocument> findByMedicalRecordIdOrderByUploadedAtDesc(Long medicalRecordId);
}
