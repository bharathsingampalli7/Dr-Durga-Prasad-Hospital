package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.entity.Appointment;
import com.durgaprasad.hospital.entity.NotificationLog;
import com.durgaprasad.hospital.repository.NotificationLogRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationLogRepository notificationLogRepository;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${WHATSAPP_API_TOKEN:}")
    private String whatsappApiToken;

    @Value("${WHATSAPP_PHONE_NUMBER_ID:}")
    private String whatsappPhoneNumberId;

    @Value("${FAST2SMS_API_KEY:}")
    private String fast2SmsApiKey;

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

            // Optional Real Mobile Delivery (when API keys are configured in Render)
            if (apt.getPatientPhone() != null && !apt.getPatientPhone().isBlank()) {
                sendWhatsAppToPatient(apt.getPatientPhone(), msgEn);
                sendSmsToPatient(apt.getPatientPhone(), msgEn);
            }
        } catch (Exception ignored) {
            // Never fail appointment booking/updates if notification logging fails
        }
    }

    private void sendWhatsAppToPatient(String rawPhone, String message) {
        if (whatsappApiToken == null || whatsappApiToken.isBlank()
                || whatsappPhoneNumberId == null || whatsappPhoneNumberId.isBlank()) {
            return;
        }
        try {
            String phone = rawPhone.replaceAll("[^0-9]", "");
            if (phone.length() == 10) phone = "91" + phone;
            String escaped = message.replace("\"", "\\\"");
            String body = String.format(
                    "{\"messaging_product\":\"whatsapp\",\"to\":\"%s\",\"type\":\"text\",\"text\":{\"body\":\"%s\"}}",
                    phone, escaped);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://graph.facebook.com/v19.0/" + whatsappPhoneNumberId + "/messages"))
                    .header("Authorization", "Bearer " + whatsappApiToken)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            httpClient.sendAsync(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception ignored) {}
    }

    private void sendSmsToPatient(String rawPhone, String message) {
        if (fast2SmsApiKey == null || fast2SmsApiKey.isBlank()) {
            return;
        }
        try {
            String phone = rawPhone.replaceAll("[^0-9]", "");
            if (phone.length() > 10) phone = phone.substring(phone.length() - 10);
            String escaped = message.replace("\"", "\\\"");
            String body = String.format("{\"route\":\"q\",\"message\":\"%s\",\"numbers\":\"%s\"}", escaped, phone);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://www.fast2sms.com/dev/bulkV2"))
                    .header("authorization", fast2SmsApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            httpClient.sendAsync(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception ignored) {}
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
