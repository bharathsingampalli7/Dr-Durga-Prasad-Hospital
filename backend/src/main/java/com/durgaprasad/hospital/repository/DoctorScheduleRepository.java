package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.DoctorSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, Long> {
    List<DoctorSchedule> findByDoctorIdAndActiveTrueOrderByStartTimeAsc(Long doctorId);
    List<DoctorSchedule> findByDoctorIdOrderByDayOfWeekAscStartTimeAsc(Long doctorId);
    
    @Query("SELECT s FROM DoctorSchedule s WHERE s.doctor.id = :doctorId AND UPPER(s.dayOfWeek) = UPPER(:dayOfWeek) AND s.active = true")
    List<DoctorSchedule> findByDoctorIdAndDayOfWeek(@Param("doctorId") Long doctorId, @Param("dayOfWeek") String dayOfWeek);
}
