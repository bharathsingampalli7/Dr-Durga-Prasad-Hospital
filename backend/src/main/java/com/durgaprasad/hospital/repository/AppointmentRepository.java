package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    Optional<Appointment> findByAppointmentCode(String appointmentCode);
    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(Long doctorId, LocalDate appointmentDate, String status);
    boolean existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNot(Long doctorId, LocalDate appointmentDate, String timeSlot, String status);
    List<Appointment> findByPatientPhoneOrderByAppointmentDateDescCreatedAtDesc(String patientPhone);
    List<Appointment> findByPatientUserIdOrderByAppointmentDateDescCreatedAtDesc(Long patientUserId);
    List<Appointment> findAllByOrderByAppointmentDateDescCreatedAtDesc();
}
