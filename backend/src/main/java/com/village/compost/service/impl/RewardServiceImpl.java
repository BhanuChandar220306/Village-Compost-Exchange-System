package com.village.compost.service.impl;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.entity.*;
import com.village.compost.enums.RedemptionStatus;
import com.village.compost.enums.RewardTransactionType;
import com.village.compost.enums.WasteCategory;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.*;
import com.village.compost.service.RewardService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RewardServiceImpl implements RewardService {

    private final RewardRuleRepository rewardRuleRepository;
    private final RewardAccountRepository rewardAccountRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final RewardItemRepository rewardItemRepository;
    private final RewardRedemptionRepository rewardRedemptionRepository;
    private final UserRepository userRepository;

    public RewardServiceImpl(RewardRuleRepository rewardRuleRepository,
                             RewardAccountRepository rewardAccountRepository,
                             RewardTransactionRepository rewardTransactionRepository,
                             RewardItemRepository rewardItemRepository,
                             RewardRedemptionRepository rewardRedemptionRepository,
                             UserRepository userRepository) {
        this.rewardRuleRepository = rewardRuleRepository;
        this.rewardAccountRepository = rewardAccountRepository;
        this.rewardTransactionRepository = rewardTransactionRepository;
        this.rewardItemRepository = rewardItemRepository;
        this.rewardRedemptionRepository = rewardRedemptionRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void awardCollectionPoints(WasteCollection collection) {
        if (collection == null || collection.getId() == null) {
            return;
        }

        // 1. Idempotency check: prevent duplicate rewards for same collection
        if (rewardTransactionRepository.existsBySourceCollectionIdAndTransactionType(
                collection.getId(), RewardTransactionType.EARNED)) {
            return;
        }

        BigDecimal actualWeight = collection.getActualQuantity();
        if (actualWeight == null || actualWeight.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        WastePickupRequest pickup = collection.getPickupRequest();
        if (pickup == null || pickup.getHousehold() == null) {
            return;
        }

        WasteCategory category = pickup.getWasteCategory();
        Optional<RewardRule> ruleOpt = rewardRuleRepository.findByWasteCategoryAndActiveTrue(category);

        BigDecimal pointsPerKg = BigDecimal.valueOf(10.0); // Default fallback: 10 pts/kg
        BigDecimal minEligibleWeight = BigDecimal.valueOf(0.50);
        Integer maxPoints = null;

        if (ruleOpt.isPresent()) {
            RewardRule rule = ruleOpt.get();
            pointsPerKg = rule.getPointsPerKg();
            minEligibleWeight = rule.getMinimumEligibleWeightKg() != null ? rule.getMinimumEligibleWeightKg() : BigDecimal.valueOf(0.50);
            maxPoints = rule.getMaximumPointsPerCollection();
        }

        // Check minimum eligible weight
        if (actualWeight.compareTo(minEligibleWeight) < 0) {
            return;
        }

        // Calculate points
        int points = actualWeight.multiply(pointsPerKg).setScale(0, RoundingMode.HALF_UP).intValue();
        if (maxPoints != null && points > maxPoints) {
            points = maxPoints;
        }

        if (points <= 0) {
            return;
        }

        User household = pickup.getHousehold();
        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(household.getId())
                .orElseGet(() -> rewardAccountRepository.save(new RewardAccount(household)));

        account.setAvailablePoints(account.getAvailablePoints() + points);
        account.setLifetimeEarnedPoints(account.getLifetimeEarnedPoints() + points);
        rewardAccountRepository.save(account);

        RewardTransaction tx = new RewardTransaction(
                household,
                RewardTransactionType.EARNED,
                points,
                collection.getId(),
                "COL-" + collection.getId(),
                "Earned " + points + " points for " + actualWeight + " kg of " + category.getDisplayName() + " waste donation",
                LocalDateTime.now()
        );
        rewardTransactionRepository.save(tx);
    }

    @Override
    @Transactional
    public RewardAccountResponse getHouseholdAccount(Long householdUserId) {
        User user = userRepository.findById(householdUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + householdUserId));

        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(householdUserId)
                .orElseGet(() -> rewardAccountRepository.save(new RewardAccount(user)));

        return mapToAccountResponse(account);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardTransactionResponse> getHouseholdTransactions(Long householdUserId) {
        return rewardTransactionRepository.findByHouseholdUserIdOrderByTransactionDateDescCreatedAtDesc(householdUserId)
                .stream()
                .map(this::mapToTransactionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardItemResponse> getActiveRewardCatalogue(String category) {
        List<RewardItem> items;
        if (category != null && !category.trim().isEmpty() && !"ALL".equalsIgnoreCase(category.trim())) {
            items = rewardItemRepository.findByActiveTrueAndCategoryOrderByPointsRequiredAsc(category.trim());
        } else {
            items = rewardItemRepository.findByActiveTrueOrderByPointsRequiredAsc();
        }
        return items.stream().map(this::mapToItemResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RewardRedemptionResponse createRedemption(Long householdUserId, CreateRedemptionRequest request) {
        User user = userRepository.findById(householdUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + householdUserId));

        RewardItem item = rewardItemRepository.findById(request.getRewardItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Reward item not found: " + request.getRewardItemId()));

        if (!item.isActive()) {
            throw new BadRequestException("Reward item is not active for redemption");
        }

        int quantity = request.getQuantity() != null && request.getQuantity() > 0 ? request.getQuantity() : 1;
        if (item.getAvailableQuantity() < quantity) {
            throw new BadRequestException("Insufficient item stock available. In stock: " + item.getAvailableQuantity());
        }

        int totalPointsCost = item.getPointsRequired() * quantity;

        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(householdUserId)
                .orElseGet(() -> rewardAccountRepository.save(new RewardAccount(user)));

        if (account.getAvailablePoints() < totalPointsCost) {
            throw new BadRequestException("Insufficient points balance. Required: " + totalPointsCost + ", Available: " + account.getAvailablePoints());
        }

        // Deduct points & reserve stock
        account.setAvailablePoints(account.getAvailablePoints() - totalPointsCost);
        item.setAvailableQuantity(item.getAvailableQuantity() - quantity);

        rewardAccountRepository.save(account);
        rewardItemRepository.save(item);

        RewardRedemption redemption = new RewardRedemption(user, item, totalPointsCost, quantity, RedemptionStatus.PENDING);
        redemption.setRequestedAt(LocalDateTime.now());
        RewardRedemption savedRedemption = rewardRedemptionRepository.save(redemption);

        // Record transaction
        RewardTransaction tx = new RewardTransaction(
                user,
                RewardTransactionType.REDEEMED,
                -totalPointsCost,
                null,
                "RED-" + savedRedemption.getId(),
                "Redeemed " + quantity + "x " + item.getRewardName() + " for " + totalPointsCost + " points",
                LocalDateTime.now()
        );
        rewardTransactionRepository.save(tx);

        return mapToRedemptionResponse(savedRedemption);
    }

    @Override
    @Transactional
    public RewardRedemptionResponse cancelRedemption(Long householdUserId, Long redemptionId) {
        RewardRedemption redemption = rewardRedemptionRepository.findById(redemptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Redemption not found: " + redemptionId));

        if (!redemption.getHouseholdUser().getId().equals(householdUserId)) {
            throw new AccessDeniedException("You do not have permission to cancel this redemption");
        }

        if (redemption.getRedemptionStatus() != RedemptionStatus.PENDING) {
            throw new BadRequestException("Only pending redemptions can be cancelled. Current status: " + redemption.getRedemptionStatus());
        }

        // Restore points & stock
        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(householdUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward account not found for user: " + householdUserId));

        RewardItem item = redemption.getRewardItem();

        account.setAvailablePoints(account.getAvailablePoints() + redemption.getPointsSpent());
        item.setAvailableQuantity(item.getAvailableQuantity() + redemption.getQuantity());

        redemption.setRedemptionStatus(RedemptionStatus.CANCELLED);

        rewardAccountRepository.save(account);
        rewardItemRepository.save(item);
        RewardRedemption saved = rewardRedemptionRepository.save(redemption);

        RewardTransaction tx = new RewardTransaction(
                redemption.getHouseholdUser(),
                RewardTransactionType.REVERSAL,
                redemption.getPointsSpent(),
                null,
                "REV-" + saved.getId(),
                "Restored " + redemption.getPointsSpent() + " points from cancelled redemption #" + saved.getId(),
                LocalDateTime.now()
        );
        rewardTransactionRepository.save(tx);

        return mapToRedemptionResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardRedemptionResponse> getHouseholdRedemptions(Long householdUserId, RedemptionStatus status) {
        List<RewardRedemption> redemptions;
        if (status != null) {
            redemptions = rewardRedemptionRepository.findByHouseholdUserIdAndRedemptionStatusOrderByRequestedAtDesc(householdUserId, status);
        } else {
            redemptions = rewardRedemptionRepository.findByHouseholdUserIdOrderByRequestedAtDesc(householdUserId);
        }
        return redemptions.stream().map(this::mapToRedemptionResponse).collect(Collectors.toList());
    }

    // ==========================================
    // ADMIN REWARD RULES
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<RewardRuleResponse> getAllRewardRules() {
        return rewardRuleRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToRuleResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RewardRuleResponse createRewardRule(CreateRewardRuleRequest request) {
        if (rewardRuleRepository.existsByWasteCategory(request.getWasteCategory())) {
            throw new BadRequestException("Reward rule already exists for category: " + request.getWasteCategory());
        }

        RewardRule rule = new RewardRule(
                request.getWasteCategory(),
                request.getPointsPerKg(),
                request.getMinimumEligibleWeightKg() != null ? request.getMinimumEligibleWeightKg() : BigDecimal.valueOf(0.50),
                request.getMaximumPointsPerCollection(),
                request.getActive() != null ? request.getActive() : true
        );

        RewardRule saved = rewardRuleRepository.save(rule);
        return mapToRuleResponse(saved);
    }

    @Override
    @Transactional
    public RewardRuleResponse updateRewardRule(Long ruleId, UpdateRewardRuleRequest request) {
        RewardRule rule = rewardRuleRepository.findById(ruleId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward rule not found: " + ruleId));

        if (request.getPointsPerKg() != null) {
            rule.setPointsPerKg(request.getPointsPerKg());
        }
        if (request.getMinimumEligibleWeightKg() != null) {
            rule.setMinimumEligibleWeightKg(request.getMinimumEligibleWeightKg());
        }
        if (request.getMaximumPointsPerCollection() != null) {
            rule.setMaximumPointsPerCollection(request.getMaximumPointsPerCollection());
        }
        if (request.getActive() != null) {
            rule.setActive(request.getActive());
        }

        RewardRule saved = rewardRuleRepository.save(rule);
        return mapToRuleResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRewardRule(Long ruleId) {
        RewardRule rule = rewardRuleRepository.findById(ruleId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward rule not found: " + ruleId));
        rewardRuleRepository.delete(rule);
    }

    // ==========================================
    // ADMIN REWARD CATALOGUE
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<RewardItemResponse> getAllRewardItems() {
        return rewardItemRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToItemResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RewardItemResponse createRewardItem(CreateRewardItemRequest request) {
        RewardItem item = new RewardItem(
                request.getRewardName().trim(),
                request.getDescription(),
                request.getCategory().trim(),
                request.getPointsRequired(),
                request.getAvailableQuantity(),
                request.getImageUrl(),
                request.getActive() != null ? request.getActive() : true
        );

        RewardItem saved = rewardItemRepository.save(item);
        return mapToItemResponse(saved);
    }

    @Override
    @Transactional
    public RewardItemResponse updateRewardItem(Long itemId, UpdateRewardItemRequest request) {
        RewardItem item = rewardItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward item not found: " + itemId));

        if (request.getRewardName() != null && !request.getRewardName().trim().isEmpty()) {
            item.setRewardName(request.getRewardName().trim());
        }
        if (request.getDescription() != null) {
            item.setDescription(request.getDescription());
        }
        if (request.getCategory() != null && !request.getCategory().trim().isEmpty()) {
            item.setCategory(request.getCategory().trim());
        }
        if (request.getPointsRequired() != null) {
            item.setPointsRequired(request.getPointsRequired());
        }
        if (request.getAvailableQuantity() != null) {
            item.setAvailableQuantity(request.getAvailableQuantity());
        }
        if (request.getImageUrl() != null) {
            item.setImageUrl(request.getImageUrl());
        }
        if (request.getActive() != null) {
            item.setActive(request.getActive());
        }

        RewardItem saved = rewardItemRepository.save(item);
        return mapToItemResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRewardItem(Long itemId) {
        RewardItem item = rewardItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward item not found: " + itemId));
        rewardItemRepository.delete(item);
    }

    // ==========================================
    // ADMIN REDEMPTIONS PROCESSING
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<RewardRedemptionResponse> getAllRedemptions(RedemptionStatus status) {
        List<RewardRedemption> list;
        if (status != null) {
            list = rewardRedemptionRepository.findByRedemptionStatusOrderByRequestedAtDesc(status);
        } else {
            list = rewardRedemptionRepository.findAllByOrderByRequestedAtDesc();
        }
        return list.stream().map(this::mapToRedemptionResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RewardRedemptionResponse approveRedemption(Long redemptionId, Long adminId) {
        RewardRedemption redemption = rewardRedemptionRepository.findById(redemptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Redemption not found: " + redemptionId));

        if (redemption.getRedemptionStatus() != RedemptionStatus.PENDING) {
            throw new BadRequestException("Only pending redemptions can be approved. Current status: " + redemption.getRedemptionStatus());
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found: " + adminId));

        redemption.setRedemptionStatus(RedemptionStatus.APPROVED);
        redemption.setApprovedAt(LocalDateTime.now());
        redemption.setHandledBy(admin);

        RewardRedemption saved = rewardRedemptionRepository.save(redemption);
        return mapToRedemptionResponse(saved);
    }

    @Override
    @Transactional
    public RewardRedemptionResponse rejectRedemption(Long redemptionId, Long adminId, RejectRedemptionRequest request) {
        RewardRedemption redemption = rewardRedemptionRepository.findById(redemptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Redemption not found: " + redemptionId));

        if (redemption.getRedemptionStatus() != RedemptionStatus.PENDING &&
                redemption.getRedemptionStatus() != RedemptionStatus.APPROVED) {
            throw new BadRequestException("Cannot reject redemption with status: " + redemption.getRedemptionStatus());
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found: " + adminId));

        // Restore points & item stock
        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(redemption.getHouseholdUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reward account not found for user: " + redemption.getHouseholdUser().getId()));
        RewardItem item = redemption.getRewardItem();

        account.setAvailablePoints(account.getAvailablePoints() + redemption.getPointsSpent());
        item.setAvailableQuantity(item.getAvailableQuantity() + redemption.getQuantity());

        redemption.setRedemptionStatus(RedemptionStatus.REJECTED);
        redemption.setRejectionReason(request.getRejectionReason());
        redemption.setHandledBy(admin);

        rewardAccountRepository.save(account);
        rewardItemRepository.save(item);
        RewardRedemption saved = rewardRedemptionRepository.save(redemption);

        RewardTransaction tx = new RewardTransaction(
                redemption.getHouseholdUser(),
                RewardTransactionType.REVERSAL,
                redemption.getPointsSpent(),
                null,
                "REJ-" + saved.getId(),
                "Refunded " + redemption.getPointsSpent() + " points for rejected redemption #" + saved.getId() + ". Reason: " + request.getRejectionReason(),
                LocalDateTime.now()
        );
        rewardTransactionRepository.save(tx);

        return mapToRedemptionResponse(saved);
    }

    @Override
    @Transactional
    public RewardRedemptionResponse fulfilRedemption(Long redemptionId, Long adminId) {
        RewardRedemption redemption = rewardRedemptionRepository.findById(redemptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Redemption not found: " + redemptionId));

        if (redemption.getRedemptionStatus() != RedemptionStatus.PENDING &&
                redemption.getRedemptionStatus() != RedemptionStatus.APPROVED) {
            throw new BadRequestException("Cannot fulfil redemption with status: " + redemption.getRedemptionStatus());
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found: " + adminId));

        RewardAccount account = rewardAccountRepository.findByHouseholdUserId(redemption.getHouseholdUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reward account not found for user: " + redemption.getHouseholdUser().getId()));

        account.setLifetimeRedeemedPoints(account.getLifetimeRedeemedPoints() + redemption.getPointsSpent());
        rewardAccountRepository.save(account);

        redemption.setRedemptionStatus(RedemptionStatus.FULFILLED);
        redemption.setFulfilledAt(LocalDateTime.now());
        redemption.setHandledBy(admin);

        RewardRedemption saved = rewardRedemptionRepository.save(redemption);
        return mapToRedemptionResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getRewardOverviewStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEarnedPoints", rewardAccountRepository.sumTotalEarnedPoints());
        stats.put("totalRedeemedPoints", rewardAccountRepository.sumTotalRedeemedPoints());
        stats.put("totalAvailablePoints", rewardAccountRepository.sumTotalAvailablePoints());
        stats.put("pendingRedemptionsCount", rewardRedemptionRepository.countByRedemptionStatus(RedemptionStatus.PENDING));
        stats.put("approvedRedemptionsCount", rewardRedemptionRepository.countByRedemptionStatus(RedemptionStatus.APPROVED));
        stats.put("fulfilledRedemptionsCount", rewardRedemptionRepository.countByRedemptionStatus(RedemptionStatus.FULFILLED));
        return stats;
    }

    // ==========================================
    // MAPPERS
    // ==========================================

    private RewardRuleResponse mapToRuleResponse(RewardRule rule) {
        RewardRuleResponse res = new RewardRuleResponse();
        res.setId(rule.getId());
        res.setWasteCategory(rule.getWasteCategory());
        res.setCategoryDisplayName(rule.getWasteCategory().getDisplayName());
        res.setPointsPerKg(rule.getPointsPerKg());
        res.setMinimumEligibleWeightKg(rule.getMinimumEligibleWeightKg());
        res.setMaximumPointsPerCollection(rule.getMaximumPointsPerCollection());
        res.setActive(rule.isActive());
        res.setCreatedAt(rule.getCreatedAt());
        res.setUpdatedAt(rule.getUpdatedAt());
        return res;
    }

    private RewardAccountResponse mapToAccountResponse(RewardAccount account) {
        RewardAccountResponse res = new RewardAccountResponse();
        res.setId(account.getId());
        res.setHouseholdUserId(account.getHouseholdUser().getId());
        res.setHouseholdName(account.getHouseholdUser().getFullName());
        res.setHouseholdEmail(account.getHouseholdUser().getEmail());
        res.setVillage(account.getHouseholdUser().getVillage());
        res.setAvailablePoints(account.getAvailablePoints());
        res.setLifetimeEarnedPoints(account.getLifetimeEarnedPoints());
        res.setLifetimeRedeemedPoints(account.getLifetimeRedeemedPoints());
        res.setCreatedAt(account.getCreatedAt());
        res.setUpdatedAt(account.getUpdatedAt());
        return res;
    }

    private RewardTransactionResponse mapToTransactionResponse(RewardTransaction tx) {
        RewardTransactionResponse res = new RewardTransactionResponse();
        res.setId(tx.getId());
        res.setHouseholdUserId(tx.getHouseholdUser().getId());
        res.setHouseholdName(tx.getHouseholdUser().getFullName());
        res.setTransactionType(tx.getTransactionType());
        res.setPoints(tx.getPoints());
        res.setSourceCollectionId(tx.getSourceCollectionId());
        res.setReferenceId(tx.getReferenceId());
        res.setDescription(tx.getDescription());
        res.setTransactionDate(tx.getTransactionDate());
        res.setCreatedAt(tx.getCreatedAt());
        return res;
    }

    private RewardItemResponse mapToItemResponse(RewardItem item) {
        RewardItemResponse res = new RewardItemResponse();
        res.setId(item.getId());
        res.setRewardName(item.getRewardName());
        res.setDescription(item.getDescription());
        res.setCategory(item.getCategory());
        res.setPointsRequired(item.getPointsRequired());
        res.setAvailableQuantity(item.getAvailableQuantity());
        res.setImageUrl(item.getImageUrl());
        res.setActive(item.isActive());
        res.setCreatedAt(item.getCreatedAt());
        res.setUpdatedAt(item.getUpdatedAt());
        return res;
    }

    private RewardRedemptionResponse mapToRedemptionResponse(RewardRedemption redemption) {
        RewardRedemptionResponse res = new RewardRedemptionResponse();
        res.setId(redemption.getId());
        res.setHouseholdUserId(redemption.getHouseholdUser().getId());
        res.setHouseholdName(redemption.getHouseholdUser().getFullName());
        res.setHouseholdEmail(redemption.getHouseholdUser().getEmail());
        res.setHouseholdPhone(redemption.getHouseholdUser().getPhoneNumber());
        res.setVillage(redemption.getHouseholdUser().getVillage());

        if (redemption.getRewardItem() != null) {
            res.setRewardItemId(redemption.getRewardItem().getId());
            res.setRewardName(redemption.getRewardItem().getRewardName());
            res.setRewardCategory(redemption.getRewardItem().getCategory());
        }

        res.setPointsSpent(redemption.getPointsSpent());
        res.setQuantity(redemption.getQuantity());
        res.setRedemptionStatus(redemption.getRedemptionStatus());
        res.setRequestedAt(redemption.getRequestedAt());
        res.setApprovedAt(redemption.getApprovedAt());
        res.setFulfilledAt(redemption.getFulfilledAt());
        res.setRejectionReason(redemption.getRejectionReason());

        if (redemption.getHandledBy() != null) {
            res.setHandledByName(redemption.getHandledBy().getFullName());
        }

        res.setCreatedAt(redemption.getCreatedAt());
        res.setUpdatedAt(redemption.getUpdatedAt());
        return res;
    }
}
