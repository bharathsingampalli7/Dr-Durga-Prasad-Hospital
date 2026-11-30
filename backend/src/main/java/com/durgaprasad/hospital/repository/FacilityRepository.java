package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Facility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FacilityRepository extends JpaRepository<Facility, Long> {
    List<Facility> findAllByOrderByDisplayOrderAsc();
    List<Facility> findByConfirmedOperationalTrueOrderByDisplayOrderAsc();
    Optional<Facility> findByCode(String code);
    boolean existsByCode(String code);
}
