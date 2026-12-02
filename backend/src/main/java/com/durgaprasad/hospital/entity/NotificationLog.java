package com.durgaprasad.hospital.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notification_logs")
public class NotificationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "appointment_id")
    private Long appointmentId;

    @Column(name = "appointment_code", length = 30)
    private String appointmentCode;

    @Column(name = "event_type", nullable = false, length = 40)
    private String eventType;

    @Column(name = "recipient_role", nullable = false, length = 30)
    private String recipientRole;

    @Column(nullable = false, length = 30)
    private String channel = "IN_APP";

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "message_en", nullable = false, columnDefinition = "TEXT")
    private String messageEn;

    @Column(name = "message_te", nullable = false, columnDefinition = "TEXT")
    private String messageTe;

    @Column(name = "is_read", nullable = false)
    private boolean read = false;

    @Column(nullable = false, length = 30)
    private String status = "SENT";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAppointmentId() { return appointmentId; }
    public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

    public String getAppointmentCode() { return appointmentCode; }
    public void setAppointmentCode(String appointmentCode) { this.appointmentCode = appointmentCode; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getRecipientRole() { return recipientRole; }
    public void setRecipientRole(String recipientRole) { this.recipientRole = recipientRole; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessageEn() { return messageEn; }
    public void setMessageEn(String messageEn) { this.messageEn = messageEn; }

    public String getMessageTe() { return messageTe; }
    public void setMessageTe(String messageTe) { this.messageTe = messageTe; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
