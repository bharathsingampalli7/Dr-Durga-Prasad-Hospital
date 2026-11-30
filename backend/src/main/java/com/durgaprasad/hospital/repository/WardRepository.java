package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WardRepository extends JpaRepository<Ward, Long> {
    List<Ward> findByActiveTrueOrderByWardNameAsc();
    List<Ward> findAllByOrderByWardNameAsc();
    Optional<Ward> findByWardNameIgnoreCase(String wardName);
    boolean existsByWardNameIgnoreCase(String wardName);
}
