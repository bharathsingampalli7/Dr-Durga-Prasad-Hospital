package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.BedCapacity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BedCapacityRepository extends JpaRepository<BedCapacity, Long> {
    List<BedCapacity> findByHospitalProfileId(Long hospitalId);
    List<BedCapacity> findByActiveTrue();
}
