package com.durgaprasad.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank(message = "Username is required")
        private String username;

        @NotBlank(message = "Password is required")
        private String password;

        public LoginRequest() {}

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class LoginResponse {
        private String token;
        private String type = "Bearer";
        private String username;
        private String fullName;
        private java.util.List<String> roles;

        public LoginResponse(String token, String username, String fullName, java.util.List<String> roles) {
            this.token = token;
            this.username = username;
            this.fullName = fullName;
            this.roles = roles;
        }

        public String getToken() { return token; }
        public String getType() { return type; }
        public String getUsername() { return username; }
        public String getFullName() { return fullName; }
        public java.util.List<String> getRoles() { return roles; }
    }

    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 8, message = "Password must be at least 8 characters long")
        private String newPassword;

        public ChangePasswordRequest() {}

        public String getCurrentPassword() { return currentPassword; }
        public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }

        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }
}
