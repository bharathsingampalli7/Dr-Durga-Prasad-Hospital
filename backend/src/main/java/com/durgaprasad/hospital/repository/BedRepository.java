package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Bed;
import com.durgaprasad.hospital.entity.BedStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BedRepository extends JpaRepository<Bed, Long> {
    List<Bed> findByWardIdAndActiveTrueOrderByBedNumberAsc(Long wardId);
    List<Bed> findByWardIdOrderByBedNumberAsc(Long wardId);
    List<Bed> findByStatus(BedStatus status);
    Optional<Bed> findByWardIdAndBedNumberIgnoreCase(Long wardId, String bedNumber);
    boolean existsByWardIdAndBedNumberIgnoreCase(Long wardId, String bedNumber);

    @Query("SELECT b FROM Bed b WHERE b.ward.id = :wardId AND b.active = true")
    List<Bed> findActiveBedsInWard(@Param("wardId") Long wardId);
}
