package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long>, JpaSpecificationExecutor<Doctor> {
    List<Doctor> findByActiveTrueOrderByFullNameAsc();
    List<Doctor> findAllByOrderByFullNameAsc();

    @Query("SELECT DISTINCT d.speciality FROM Doctor d WHERE d.active = true ORDER BY d.speciality ASC")
    List<String> findDistinctSpecialities();
}
