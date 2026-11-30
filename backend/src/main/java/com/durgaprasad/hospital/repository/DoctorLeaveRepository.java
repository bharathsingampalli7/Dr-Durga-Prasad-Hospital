package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.DoctorLeave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DoctorLeaveRepository extends JpaRepository<DoctorLeave, Long> {
    List<DoctorLeave> findByDoctorIdOrderByStartDateDesc(Long doctorId);

    @Query("SELECT l FROM DoctorLeave l WHERE l.doctor.id = :doctorId AND :date BETWEEN l.startDate AND l.endDate")
    List<DoctorLeave> findActiveLeavesForDoctorOnDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);
}
