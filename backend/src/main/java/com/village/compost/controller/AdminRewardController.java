package com.village.compost.controller;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.enums.RedemptionStatus;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.PanchayatService;
import com.village.compost.service.RewardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminRewardController {

    private final RewardService rewardService;
    private final PanchayatService panchayatService;
    private final UserRepository userRepository;

    public AdminRewardController(RewardService rewardService,
                                 PanchayatService panchayatService,
                                 UserRepository userRepository) {
        this.rewardService = rewardService;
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

    // ==========================================
    // REWARD RULES MANAGEMENT
    // ==========================================

    @GetMapping("/rewards/rules")
    public ResponseEntity<ApiResponse<List<RewardRuleResponse>>> getAllRules() {
        List<RewardRuleResponse> list = rewardService.getAllRewardRules();
        return ResponseEntity.ok(ApiResponse.ok("Reward rules fetched successfully", list));
    }

    @PostMapping("/rewards/rules")
    public ResponseEntity<ApiResponse<RewardRuleResponse>> createRule(
            @Valid @RequestBody CreateRewardRuleRequest request
    ) {
        RewardRuleResponse response = rewardService.createRewardRule(request);
        return new ResponseEntity<>(ApiResponse.ok("Reward rule created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/rewards/rules/{id}")
    public ResponseEntity<ApiResponse<RewardRuleResponse>> updateRule(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRewardRuleRequest request
    ) {
        RewardRuleResponse response = rewardService.updateRewardRule(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Reward rule updated successfully", response));
    }

    @DeleteMapping("/rewards/rules/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteRule(@PathVariable Long id) {
        rewardService.deleteRewardRule(id);
        return ResponseEntity.ok(ApiResponse.ok("Reward rule deleted successfully", null));
    }

    // ==========================================
    // REWARD ITEMS CATALOGUE MANAGEMENT
    // ==========================================

    @GetMapping("/rewards/items")
    public ResponseEntity<ApiResponse<List<RewardItemResponse>>> getAllItems() {
        List<RewardItemResponse> list = rewardService.getAllRewardItems();
        return ResponseEntity.ok(ApiResponse.ok("Reward items fetched successfully", list));
    }

    @PostMapping("/rewards/items")
    public ResponseEntity<ApiResponse<RewardItemResponse>> createItem(
            @Valid @RequestBody CreateRewardItemRequest request
    ) {
        RewardItemResponse response = rewardService.createRewardItem(request);
        return new ResponseEntity<>(ApiResponse.ok("Reward item created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/rewards/items/{id}")
    public ResponseEntity<ApiResponse<RewardItemResponse>> updateItem(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRewardItemRequest request
    ) {
        RewardItemResponse response = rewardService.updateRewardItem(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Reward item updated successfully", response));
    }

    @DeleteMapping("/rewards/items/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteItem(@PathVariable Long id) {
        rewardService.deleteRewardItem(id);
        return ResponseEntity.ok(ApiResponse.ok("Reward item deleted successfully", null));
    }

    // ==========================================
    // REDEMPTIONS PROCESSING
    // ==========================================

    @GetMapping("/rewards/redemptions")
    public ResponseEntity<ApiResponse<List<RewardRedemptionResponse>>> getAllRedemptions(
            @RequestParam(required = false) RedemptionStatus status
    ) {
        List<RewardRedemptionResponse> list = rewardService.getAllRedemptions(status);
        return ResponseEntity.ok(ApiResponse.ok("Redemptions fetched successfully", list));
    }

    @PutMapping("/rewards/redemptions/{id}/approve")
    public ResponseEntity<ApiResponse<RewardRedemptionResponse>> approveRedemption(
            Authentication authentication,
            @PathVariable Long id
    ) {
        RewardRedemptionResponse response = rewardService.approveRedemption(id, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Redemption approved successfully", response));
    }

    @PutMapping("/rewards/redemptions/{id}/reject")
    public ResponseEntity<ApiResponse<RewardRedemptionResponse>> rejectRedemption(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody RejectRedemptionRequest request
    ) {
        RewardRedemptionResponse response = rewardService.rejectRedemption(id, getUserId(authentication), request);
        return ResponseEntity.ok(ApiResponse.ok("Redemption rejected and points refunded", response));
    }

    @PutMapping("/rewards/redemptions/{id}/fulfil")
    public ResponseEntity<ApiResponse<RewardRedemptionResponse>> fulfilRedemption(
            Authentication authentication,
            @PathVariable Long id
    ) {
        RewardRedemptionResponse response = rewardService.fulfilRedemption(id, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Redemption fulfilled successfully", response));
    }

    @GetMapping("/rewards/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRewardStats() {
        Map<String, Object> stats = rewardService.getRewardOverviewStats();
        return ResponseEntity.ok(ApiResponse.ok("Reward overview statistics fetched", stats));
    }

    // ==========================================
    // PANCHAYAT GOVERNANCE USER MANAGEMENT
    // ==========================================

    @PostMapping("/panchayat/users")
    public ResponseEntity<ApiResponse<PanchayatProfileResponse>> createPanchayatUser(
            @Valid @RequestBody CreatePanchayatUserRequest request
    ) {
        PanchayatProfileResponse response = panchayatService.createPanchayatUser(request);
        return new ResponseEntity<>(ApiResponse.ok("Panchayat governance user created successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/panchayat/users")
    public ResponseEntity<ApiResponse<List<PanchayatProfileResponse>>> getAllPanchayatUsers() {
        List<PanchayatProfileResponse> list = panchayatService.getAllPanchayatProfiles();
        return ResponseEntity.ok(ApiResponse.ok("Panchayat profiles fetched successfully", list));
    }

    @PutMapping("/panchayat/profiles/{id}")
    public ResponseEntity<ApiResponse<PanchayatProfileResponse>> updatePanchayatProfile(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePanchayatProfileRequest request
    ) {
        PanchayatProfileResponse response = panchayatService.updatePanchayatProfile(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Panchayat profile updated successfully", response));
    }
}
