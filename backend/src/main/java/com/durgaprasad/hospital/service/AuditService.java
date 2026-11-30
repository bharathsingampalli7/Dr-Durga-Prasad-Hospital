package com.durgaprasad.hospital.service;

import com.durgaprasad.hospital.entity.AuditLog;
import com.durgaprasad.hospital.repository.AuditLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void logAction(String action, String entityName, String entityId, String details, HttpServletRequest request) {
        String username = "ANONYMOUS";
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            username = auth.getName();
        }

        String ip = (request != null) ? request.getRemoteAddr() : "INTERNAL";
        String userAgent = (request != null) ? request.getHeader("User-Agent") : "SYSTEM";

        AuditLog log = new AuditLog(username, action, entityName, entityId, details, ip);
        log.setUserAgent(userAgent);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }
}
