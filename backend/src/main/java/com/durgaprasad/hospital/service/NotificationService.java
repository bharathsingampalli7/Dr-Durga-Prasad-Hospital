package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.entity.Appointment;
import com.durgaprasad.hospital.entity.NotificationLog;
import com.durgaprasad.hospital.repository.NotificationLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationLogRepository notificationLogRepository;

    public NotificationService(NotificationLogRepository notificationLogRepository) {
        this.notificationLogRepository = notificationLogRepository;
    }

    public void notifyAppointmentEvent(Appointment apt, String eventType) {
        try {
            String title;
            String msgEn;
            String msgTe;

            String docName = apt.getDoctor() != null ? apt.getDoctor().getFullName() : "Doctor";
            String deptName = apt.getDepartment() != null ? apt.getDepartment().getDisplayName() : "Department";
            String date = apt.getAppointmentDate() != null ? apt.getAppointmentDate().toString() : "";
            String slot = apt.getTimeSlot() != null ? apt.getTimeSlot() : "";

            switch (eventType) {
                case "BOOKED":
                    title = "New Appointment: " + apt.getAppointmentCode();
                    msgEn = String.format("New booking %s for %s with %s (%s) on %s at %s.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName, deptName, date, slot);
                    msgTe = String.format("కొత్త అపాయింట్‌మెంట్ %s: %s గారికి %s (%s) తో %s న %s కు బుక్ చేయబడింది.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName, deptName, date, slot);
                    break;
                case "CONFIRMED":
                    title = "Appointment Confirmed: " + apt.getAppointmentCode();
                    msgEn = String.format("Appointment %s for %s with %s on %s at %s is CONFIRMED.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName, date, slot);
                    msgTe = String.format("అపాయింట్‌మెంట్ %s (%s) %s గారితో %s న %s కు ఖరారు చేయబడింది.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName, date, slot);
                    break;
                case "CANCELLED":
                    title = "Appointment Cancelled: " + apt.getAppointmentCode();
                    msgEn = String.format("Appointment %s for %s with %s on %s at %s has been CANCELLED.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName, date, slot);
                    msgTe = String.format("%s న %s కు %s గారితో ఉన్న అపాయింట్‌మెంట్ %s (%s) రద్దు చేయబడింది.",
                            date, slot, docName, apt.getAppointmentCode(), apt.getPatientName());
                    break;
                case "COMPLETED":
                    title = "Appointment Completed: " + apt.getAppointmentCode();
                    msgEn = String.format("Appointment %s for %s with %s is marked COMPLETED.",
                            apt.getAppointmentCode(), apt.getPatientName(), docName);
                    msgTe = String.format("%s గారి అపాయింట్‌మెంట్ %s (%s) పూర్తయింది.",
                            apt.getPatientName(), apt.getAppointmentCode(), docName);
                    break;
                default:
                    title = "Appointment Update: " + apt.getAppointmentCode();
                    msgEn = String.format("Appointment %s updated (%s).", apt.getAppointmentCode(), eventType);
                    msgTe = String.format("అపాయింట్‌మెంట్ %s నవీకరించబడింది (%s).", apt.getAppointmentCode(), eventType);
            }

            NotificationLog log = new NotificationLog();
            log.setAppointmentId(apt.getId());
            log.setAppointmentCode(apt.getAppointmentCode());
            log.setEventType(eventType);
            log.setRecipientRole("ADMIN_AND_RECEPTION");
            log.setChannel("IN_APP_AND_PUSH");
            log.setTitle(title);
            log.setMessageEn(msgEn);
            log.setMessageTe(msgTe);
            log.setRead(false);
            log.setStatus("SENT");

            notificationLogRepository.save(log);
        } catch (Exception ignored) {
            // Never fail appointment booking/updates if notification logging fails
        }
    }

    public List<NotificationLog> getRecentNotifications() {
        return notificationLogRepository.findTop50ByOrderByCreatedAtDesc();
    }

    public long getUnreadCount() {
        return notificationLogRepository.countByReadFalse();
    }

    @Transactional
    public void markAsRead(Long id) {
        notificationLogRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationLogRepository.save(n);
        });
    }

    @Transactional
    public void markAllAsRead() {
        List<NotificationLog> all = notificationLogRepository.findTop50ByOrderByCreatedAtDesc();
        all.forEach(n -> n.setRead(true));
        notificationLogRepository.saveAll(all);
    }
}
