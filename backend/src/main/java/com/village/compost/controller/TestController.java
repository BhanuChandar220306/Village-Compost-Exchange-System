package com.village.compost.controller;

import com.village.compost.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/test")
public class TestController {

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<Map<String, String>>> publicEndpoint() {
        return ResponseEntity.ok(ApiResponse.ok("Public endpoint accessed successfully", Map.of(
                "status", "UP",
                "message", "This is an unauthenticated public route."
        )));
    }

    @GetMapping("/household")
    @PreAuthorize("hasRole('HOUSEHOLD') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> householdEndpoint(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.ok("Household access granted", Map.of(
                "user", authentication.getName(),
                "role", "HOUSEHOLD",
                "message", "Welcome to the Household organic waste management module"
        )));
    }

    @GetMapping("/collector")
    @PreAuthorize("hasRole('COLLECTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> collectorEndpoint(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.ok("Collector access granted", Map.of(
                "user", authentication.getName(),
                "role", "COLLECTOR",
                "message", "Welcome to the Waste Collector pickup schedule module"
        )));
    }

    @GetMapping("/farmer")
    @PreAuthorize("hasRole('FARMER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> farmerEndpoint(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.ok("Farmer access granted", Map.of(
                "user", authentication.getName(),
                "role", "FARMER",
                "message", "Welcome to the Farmer compost ordering & distribution module"
        )));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> adminEndpoint(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.ok("Admin access granted", Map.of(
                "user", authentication.getName(),
                "role", "ADMIN",
                "message", "Welcome to the System Administration & Village Exchange Control Center"
        )));
    }
}
