package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    List<NotificationLog> findTop50ByOrderByCreatedAtDesc();
    long countByReadFalse();
    List<NotificationLog> findByAppointmentCodeOrderByCreatedAtDesc(String appointmentCode);
}
