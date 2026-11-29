package com.village.compost.service;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.entity.WasteCollection;
import com.village.compost.enums.RedemptionStatus;

import java.util.List;
import java.util.Map;

public interface RewardService {

    // Internal automatic points award
    void awardCollectionPoints(WasteCollection collection);

    // Household APIs
    RewardAccountResponse getHouseholdAccount(Long householdUserId);
    List<RewardTransactionResponse> getHouseholdTransactions(Long householdUserId);
    List<RewardItemResponse> getActiveRewardCatalogue(String category);
    RewardRedemptionResponse createRedemption(Long householdUserId, CreateRedemptionRequest request);
    RewardRedemptionResponse cancelRedemption(Long householdUserId, Long redemptionId);
    List<RewardRedemptionResponse> getHouseholdRedemptions(Long householdUserId, RedemptionStatus status);

    // Admin Reward Rules Management
    List<RewardRuleResponse> getAllRewardRules();
    RewardRuleResponse createRewardRule(CreateRewardRuleRequest request);
    RewardRuleResponse updateRewardRule(Long ruleId, UpdateRewardRuleRequest request);
    void deleteRewardRule(Long ruleId);

    // Admin Reward Catalogue Management
    List<RewardItemResponse> getAllRewardItems();
    RewardItemResponse createRewardItem(CreateRewardItemRequest request);
    RewardItemResponse updateRewardItem(Long itemId, UpdateRewardItemRequest request);
    void deleteRewardItem(Long itemId);

    // Admin Redemption Processing
    List<RewardRedemptionResponse> getAllRedemptions(RedemptionStatus status);
    RewardRedemptionResponse approveRedemption(Long redemptionId, Long adminId);
    RewardRedemptionResponse rejectRedemption(Long redemptionId, Long adminId, RejectRedemptionRequest request);
    RewardRedemptionResponse fulfilRedemption(Long redemptionId, Long adminId);

    // Reward Analytics
    Map<String, Object> getRewardOverviewStats();
}
