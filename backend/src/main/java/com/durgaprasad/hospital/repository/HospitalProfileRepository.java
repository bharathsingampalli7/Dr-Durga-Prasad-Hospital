package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.HospitalProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface HospitalProfileRepository extends JpaRepository<HospitalProfile, Long> {
    Optional<HospitalProfile> findFirstByOrderByIdAsc();
}
