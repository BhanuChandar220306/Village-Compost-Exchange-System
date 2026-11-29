package com.village.compost.controller;

import com.village.compost.dto.request.CreateRedemptionRequest;
import com.village.compost.dto.response.*;
import com.village.compost.enums.RedemptionStatus;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.RewardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/household/rewards")
@PreAuthorize("hasAnyRole('HOUSEHOLD', 'ADMIN')")
public class HouseholdRewardController {

    private final RewardService rewardService;
    private final UserRepository userRepository;

    public HouseholdRewardController(RewardService rewardService, UserRepository userRepository) {
        this.rewardService = rewardService;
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

    @GetMapping("/account")
    public ResponseEntity<ApiResponse<RewardAccountResponse>> getRewardAccount(Authentication authentication) {
        RewardAccountResponse response = rewardService.getHouseholdAccount(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Reward account fetched successfully", response));
    }

    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<List<RewardTransactionResponse>>> getRewardTransactions(Authentication authentication) {
        List<RewardTransactionResponse> response = rewardService.getHouseholdTransactions(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Reward transactions fetched successfully", response));
    }

    @GetMapping("/catalogue")
    public ResponseEntity<ApiResponse<List<RewardItemResponse>>> getRewardCatalogue(
            @RequestParam(required = false) String category
    ) {
        List<RewardItemResponse> response = rewardService.getActiveRewardCatalogue(category);
        return ResponseEntity.ok(ApiResponse.ok("Reward items catalogue fetched successfully", response));
    }

    @PostMapping("/redeem")
    public ResponseEntity<ApiResponse<RewardRedemptionResponse>> redeemReward(
            Authentication authentication,
            @Valid @RequestBody CreateRedemptionRequest request
    ) {
        RewardRedemptionResponse response = rewardService.createRedemption(getUserId(authentication), request);
        return new ResponseEntity<>(ApiResponse.ok("Reward redemption submitted successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/redemptions/{id}/cancel")
    public ResponseEntity<ApiResponse<RewardRedemptionResponse>> cancelRedemption(
            Authentication authentication,
            @PathVariable Long id
    ) {
        RewardRedemptionResponse response = rewardService.cancelRedemption(getUserId(authentication), id);
        return ResponseEntity.ok(ApiResponse.ok("Redemption cancelled and points refunded", response));
    }

    @GetMapping("/redemptions")
    public ResponseEntity<ApiResponse<List<RewardRedemptionResponse>>> getMyRedemptions(
            Authentication authentication,
            @RequestParam(required = false) RedemptionStatus status
    ) {
        List<RewardRedemptionResponse> response = rewardService.getHouseholdRedemptions(getUserId(authentication), status);
        return ResponseEntity.ok(ApiResponse.ok("Reward redemptions history fetched successfully", response));
    }
}
