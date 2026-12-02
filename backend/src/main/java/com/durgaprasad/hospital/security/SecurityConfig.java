package com.durgaprasad.hospital.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${hospital.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173}")
    private String allowedOrigins;

    public SecurityConfig(
            CustomUserDetailsService userDetailsService,
            JwtAuthenticationFilter jwtAuthenticationFilter
    ) {
        this.userDetailsService = userDetailsService;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        // Support exact origins and pattern matching (e.g. *.vercel.app, *.onrender.com)
        configuration.setAllowedOriginPatterns(List.of(
                "http://localhost:[*]",
                "http://127.0.0.1:[*]",
                "https://*.vercel.app",
                "https://vercel.app",
                "https://*.onrender.com"
        ));
        for (String origin : origins) {
            configuration.addAllowedOrigin(origin);
        }
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With", "Accept"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Public Endpoints: Public hospital profile, active departments, verified facilities, and auth endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/public/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/departments/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/facilities/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/hospital-profile/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/location/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/doctors/public/**", "/api/doctors/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/beds/public/**", "/api/beds/public").permitAll()
                        .requestMatchers("/api/appointments/public/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/emr/public/register").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                        // Patient EMR Endpoints
                        .requestMatchers("/api/emr/patient/**").hasRole("PATIENT")
                        // Doctor / Admin EMR Endpoints
                        .requestMatchers("/api/emr/doctor/**").hasAnyRole("DOCTOR", "SUPER_ADMIN", "HOSPITAL_ADMIN")
                        .requestMatchers("/api/emr/admin/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN", "AUDITOR")
                        // Secured Admin Endpoints: Require authentication and appropriate role
                        .requestMatchers("/api/admin/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN", "STAFF")
                        .requestMatchers(HttpMethod.POST, "/api/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN", "STAFF")
                        .requestMatchers(HttpMethod.DELETE, "/api/**").hasAnyRole("SUPER_ADMIN", "HOSPITAL_ADMIN")
                        .anyRequest().authenticated()
                );

        http.authenticationProvider(authenticationProvider());
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
