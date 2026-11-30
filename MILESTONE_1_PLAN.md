# Dr. Durga Prasad Hospital Management Platform - Milestone 1 Implementation Plan

## 1. Context & Objectives
- **Hospital Name:** Dr. Durga Prasad Hospital
- **Location:** Near Udupi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh – 533401, India.
- **Type:** Multi-speciality
- **Bed Capacity:** Configurable / dynamic
- **Strict Compliance:** No fabricated contact numbers, doctors, bed counts, or confirmed services; demo items explicitly labeled with `[Demo]`; strong security & audit logging.

## 2. Architecture & Components
1. **Backend (`backend/`):**
   - **Framework:** Spring Boot 3.2.5 on Java 21, Maven
   - **Persistence:** Spring Data JPA + PostgreSQL (`hospital_db` on `localhost:5432`)
   - **Migrations:** Flyway with schema versioning (`V1__init_schema.sql`, `V2__initial_departments_facilities.sql`)
   - **Security:** Spring Security 6 with JWT authentication, BCrypt password hashing, RBAC (`ROLE_SUPER_ADMIN`, `ROLE_HOSPITAL_ADMIN`, `ROLE_STAFF`, `ROLE_AUDITOR`)
   - **Domain Modules:**
     - **Hospital Profile:** Name, address, type, accreditation, logo metadata, configurable dynamic bed capacity
     - **Departments:** 10 initial departments (General Medicine, Cardiology, Orthopedics, Neurology, Gynecology, General Surgery, Pediatrics, Dermatology, ENT, Other)
     - **Facilities:** 6 initial configured facilities (Emergency, ICU, Pharmacy, Operation Theatre, Blood Bank, Laboratory) with operational status flags
     - **Audit Logging:** Database-backed audit trail logging user, entity, action, timestamp, and IP
2. **Frontend (`frontend/`):**
   - **Framework:** React + TypeScript + Vite, Tailwind CSS (Navy `#0A2540`, White `#FFFFFF`, Teal `#0D9488`, accessible typography & responsive layout)
   - **Public Patient Portal:** Hospital overview, verified location, official departments list, facility overview with clear status disclaimers, contact inquiry form
   - **Secure Admin Dashboard:** JWT login, profile settings (including dynamic bed capacity management), department manager, facility status manager, audit log viewer
3. **Verification:**
   - Unit & integration tests for backend APIs
   - Production build tests for frontend
