package com.village.compost.controller;

import com.village.compost.dto.response.*;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.PanchayatService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/panchayat")
@PreAuthorize("hasAnyRole('PANCHAYAT', 'ADMIN')")
public class PanchayatController {

    private final PanchayatService panchayatService;
    private final UserRepository userRepository;

    public PanchayatController(PanchayatService panchayatService, UserRepository userRepository) {
        this.panchayatService = panchayatService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        if (authentication.getPrincipal() instanceof UserPrincipal principal) {
            return principal.getId();
        }
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authentication.getName()))
                .getId();
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<PanchayatProfileResponse>> getProfile(Authentication authentication) {
        PanchayatProfileResponse response = panchayatService.getPanchayatProfileByUserId(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Panchayat profile fetched successfully", response));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<PanchayatDashboardResponse>> getDashboard(
            Authentication authentication,
            @RequestParam(required = false) String village
    ) {
        PanchayatDashboardResponse response = panchayatService.getPanchayatDashboard(getUserId(authentication), village);
        return ResponseEntity.ok(ApiResponse.ok("Panchayat dashboard data fetched successfully", response));
    }

    @GetMapping("/analytics/waste")
    public ResponseEntity<ApiResponse<VillageWasteAnalyticsResponse>> getWasteAnalytics(
            Authentication authentication,
            @RequestParam(required = false) String village
    ) {
        VillageWasteAnalyticsResponse response = panchayatService.getWasteAnalytics(getUserId(authentication), village);
        return ResponseEntity.ok(ApiResponse.ok("Village waste analytics fetched successfully", response));
    }

    @GetMapping("/analytics/compost")
    public ResponseEntity<ApiResponse<VillageCompostAnalyticsResponse>> getCompostAnalytics(
            Authentication authentication,
            @RequestParam(required = false) String village
    ) {
        VillageCompostAnalyticsResponse response = panchayatService.getCompostAnalytics(getUserId(authentication), village);
        return ResponseEntity.ok(ApiResponse.ok("Village compost analytics fetched successfully", response));
    }

    @GetMapping("/export/waste-summary")
    public ResponseEntity<byte[]> exportWasteSummary(
            Authentication authentication,
            @RequestParam(required = false) String village
    ) {
        byte[] csvData = panchayatService.generateWasteSummaryCsv(getUserId(authentication), village);
        String filename = "village_waste_summary_" + (village != null && !village.trim().isEmpty() ? village.trim().toLowerCase().replaceAll("\\s+", "_") : "report") + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvData);
    }
}
