package com.village.compost.service.impl;

import com.village.compost.dto.request.CreatePanchayatUserRequest;
import com.village.compost.dto.request.UpdatePanchayatProfileRequest;
import com.village.compost.dto.response.*;
import com.village.compost.entity.*;
import com.village.compost.enums.RedemptionStatus;
import com.village.compost.enums.UserRole;
import com.village.compost.enums.UserStatus;
import com.village.compost.enums.WasteCategory;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.*;
import com.village.compost.service.PanchayatService;
import com.village.compost.service.PickupMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PanchayatServiceImpl implements PanchayatService {

    private final UserRepository userRepository;
    private final PanchayatProfileRepository panchayatProfileRepository;
    private final WastePickupRequestRepository pickupRepository;
    private final WasteCollectionRepository collectionRepository;
    private final RewardAccountRepository rewardAccountRepository;
    private final RewardRedemptionRepository rewardRedemptionRepository;
    private final CompostBatchRepository compostBatchRepository;
    private final CompostInventoryRepository compostInventoryRepository;
    private final CompostDistributionRepository compostDistributionRepository;
    private final PasswordEncoder passwordEncoder;
    private final PickupMapper pickupMapper;

    public PanchayatServiceImpl(UserRepository userRepository,
                                PanchayatProfileRepository panchayatProfileRepository,
                                WastePickupRequestRepository pickupRepository,
                                WasteCollectionRepository collectionRepository,
                                RewardAccountRepository rewardAccountRepository,
                                RewardRedemptionRepository rewardRedemptionRepository,
                                CompostBatchRepository compostBatchRepository,
                                CompostInventoryRepository compostInventoryRepository,
                                CompostDistributionRepository compostDistributionRepository,
                                PasswordEncoder passwordEncoder,
                                PickupMapper pickupMapper) {
        this.userRepository = userRepository;
        this.panchayatProfileRepository = panchayatProfileRepository;
        this.pickupRepository = pickupRepository;
        this.collectionRepository = collectionRepository;
        this.rewardAccountRepository = rewardAccountRepository;
        this.rewardRedemptionRepository = rewardRedemptionRepository;
        this.compostBatchRepository = compostBatchRepository;
        this.compostInventoryRepository = compostInventoryRepository;
        this.compostDistributionRepository = compostDistributionRepository;
        this.passwordEncoder = passwordEncoder;
        this.pickupMapper = pickupMapper;
    }

    @Override
    @Transactional
    public PanchayatProfileResponse createPanchayatUser(CreatePanchayatUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new BadRequestException("Email is already registered: " + request.getEmail());
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhoneNumber().trim());
        user.setVillage(request.getAssignedVillage().trim());
        user.setRole(UserRole.PANCHAYAT);
        user.setStatus(UserStatus.ACTIVE);

        User savedUser = userRepository.save(user);

        PanchayatProfile profile = new PanchayatProfile(
                savedUser,
                request.getAssignedVillage().trim(),
                request.getOfficeName().trim(),
                request.getDesignation() != null ? request.getDesignation().trim() : "Panchayat Secretary"
        );

        PanchayatProfile savedProfile = panchayatProfileRepository.save(profile);
        return mapToProfileResponse(savedProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PanchayatProfileResponse> getAllPanchayatProfiles() {
        return panchayatProfileRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToProfileResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PanchayatProfileResponse updatePanchayatProfile(Long profileId, UpdatePanchayatProfileRequest request) {
        PanchayatProfile profile = panchayatProfileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Panchayat profile not found with id: " + profileId));

        if (request.getAssignedVillage() != null && !request.getAssignedVillage().trim().isEmpty()) {
            profile.setAssignedVillage(request.getAssignedVillage().trim());
            profile.getUser().setVillage(request.getAssignedVillage().trim());
            userRepository.save(profile.getUser());
        }
        if (request.getOfficeName() != null && !request.getOfficeName().trim().isEmpty()) {
            profile.setOfficeName(request.getOfficeName().trim());
        }
        if (request.getDesignation() != null) {
            profile.setDesignation(request.getDesignation().trim());
        }

        PanchayatProfile saved = panchayatProfileRepository.save(profile);
        return mapToProfileResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PanchayatProfileResponse getPanchayatProfileByUserId(Long userId) {
        PanchayatProfile profile = panchayatProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Panchayat profile not found for user: " + userId));
        return mapToProfileResponse(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public PanchayatDashboardResponse getPanchayatDashboard(Long userId, String targetVillage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        String village = resolveVillage(user, targetVillage);
        Optional<PanchayatProfile> profileOpt = panchayatProfileRepository.findByUserId(userId);

        PanchayatDashboardResponse resp = new PanchayatDashboardResponse();
        resp.setAssignedVillage(village);
        if (profileOpt.isPresent()) {
            resp.setOfficeName(profileOpt.get().getOfficeName());
            resp.setDesignation(profileOpt.get().getDesignation());
        } else {
            resp.setOfficeName("Gram Panchayat Office");
            resp.setDesignation(user.getRole() == UserRole.ADMIN ? "System Administrator" : "Officer");
        }

        // 1. Households stats
        long registeredHouseholds = userRepository.countByRoleAndVillageIgnoreCase(UserRole.HOUSEHOLD, village);
        long distinctDonors = pickupRepository.countDistinctHouseholdsByVillage(village);
        long activeHouseholds = pickupRepository.countActiveHouseholdsByVillage(village);
        resp.setTotalRegisteredHouseholds(Math.max(registeredHouseholds, distinctDonors));
        resp.setTotalActiveHouseholds(activeHouseholds);

        // 2. Waste stats
        BigDecimal totalWasteCollected = pickupRepository.sumTotalWasteCollectedByVillage(village);
        resp.setTotalWasteCollectedKg(totalWasteCollected != null ? totalWasteCollected : BigDecimal.ZERO);

        // 3. Reward points stats
        Long earnedPts = rewardAccountRepository.sumEarnedPointsByVillage(village);
        Long redeemedPts = rewardAccountRepository.sumRedeemedPointsByVillage(village);
        resp.setTotalPointsAwarded(earnedPts != null ? earnedPts : 0L);
        resp.setTotalPointsRedeemed(redeemedPts != null ? redeemedPts : 0L);

        // 4. Traceable Compost produced from village waste
        BigDecimal compostProduced = compostBatchRepository.sumProducedCompostByVillage(village);
        resp.setTotalTraceableCompostKg(compostProduced != null ? compostProduced : BigDecimal.ZERO);

        // Available certified stock across facilities
        BigDecimal availableStock = compostInventoryRepository.sumTotalAvailableQuantityKg();
        resp.setCertifiedCompostStockKg(availableStock != null ? availableStock : BigDecimal.ZERO);

        // Compost distributed to village farmers
        BigDecimal distributedCompost = compostDistributionRepository.sumDeliveredKgByVillage(village);
        resp.setTotalCompostDistributedKg(distributedCompost != null ? distributedCompost : BigDecimal.ZERO);

        long participatingFarmers = compostDistributionRepository.countDistinctFarmersByVillage(village);
        resp.setParticipatingFarmersCount(participatingFarmers);

        // 5. Category breakdown
        List<PanchayatDashboardResponse.CategoryBreakdownItem> breakdownItems = buildCategoryBreakdown(village, resp.getTotalWasteCollectedKg());
        resp.setWasteCategoryBreakdown(breakdownItems);

        // 6. Monthly trends
        List<PanchayatDashboardResponse.MonthlyTrendItem> monthlyTrends = buildMonthlyTrends(village);
        resp.setMonthlyTrends(monthlyTrends);

        // 7. Recent collections in this village
        List<WasteCollectionResponse> recentCollections = collectionRepository.findByVillageOrderByCollectedAtDesc(village)
                .stream()
                .limit(5)
                .map(pickupMapper::toCollectionResponse)
                .collect(Collectors.toList());
        resp.setRecentCollections(recentCollections);

        // 8. Recent redemptions in this village
        List<RewardRedemptionResponse> recentRedemptions = rewardRedemptionRepository.findAllByOrderByRequestedAtDesc()
                .stream()
                .filter(r -> r.getHouseholdUser().getVillage() != null && r.getHouseholdUser().getVillage().equalsIgnoreCase(village))
                .limit(5)
                .map(this::mapToRedemptionResponse)
                .collect(Collectors.toList());
        resp.setRecentRedemptions(recentRedemptions);

        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public VillageWasteAnalyticsResponse getWasteAnalytics(Long userId, String targetVillage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        String village = resolveVillage(user, targetVillage);

        VillageWasteAnalyticsResponse resp = new VillageWasteAnalyticsResponse();
        resp.setVillage(village);
        resp.setTotalPickupRequests(pickupRepository.countByVillageIgnoreCase(village));
        resp.setTotalCollections(collectionRepository.findByVillageOrderByCollectedAtDesc(village).size());

        BigDecimal totalWaste = pickupRepository.sumTotalWasteCollectedByVillage(village);
        resp.setTotalWasteKg(totalWaste != null ? totalWaste : BigDecimal.ZERO);
        resp.setDistinctHouseholdsDonating(pickupRepository.countDistinctHouseholdsByVillage(village));

        resp.setCategoryBreakdown(buildCategoryBreakdown(village, resp.getTotalWasteKg()));
        resp.setMonthlyTrends(buildMonthlyTrends(village));

        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public VillageCompostAnalyticsResponse getCompostAnalytics(Long userId, String targetVillage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        String village = resolveVillage(user, targetVillage);

        VillageCompostAnalyticsResponse resp = new VillageCompostAnalyticsResponse();
        resp.setVillage(village);

        BigDecimal totalWaste = pickupRepository.sumTotalWasteCollectedByVillage(village);
        resp.setTotalWasteContributedKg(totalWaste != null ? totalWaste : BigDecimal.ZERO);

        BigDecimal produced = compostBatchRepository.sumProducedCompostByVillage(village);
        resp.setEstimatedCompostProducedKg(produced != null ? produced : BigDecimal.ZERO);

        BigDecimal availableStock = compostInventoryRepository.sumTotalAvailableQuantityKg();
        resp.setAvailableCertifiedStockKg(availableStock != null ? availableStock : BigDecimal.ZERO);

        BigDecimal distributed = compostDistributionRepository.sumDeliveredKgByVillage(village);
        resp.setDistributedCompostKg(distributed != null ? distributed : BigDecimal.ZERO);

        resp.setParticipatingFarmersCount(compostDistributionRepository.countDistinctFarmersByVillage(village));

        List<CompostDistributionResponse> distList = compostDistributionRepository.findByVillageOrderByCreatedAtDesc(village)
                .stream()
                .map(this::mapToDistributionResponse)
                .collect(Collectors.toList());
        resp.setDistributions(distList);

        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] generateWasteSummaryCsv(Long userId, String targetVillage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        String village = resolveVillage(user, targetVillage);
        PanchayatDashboardResponse dashboard = getPanchayatDashboard(userId, village);

        StringBuilder sb = new StringBuilder();
        sb.append("INTELLIGENT VILLAGE COMPOST EXCHANGE SYSTEM\n");
        sb.append("VILLAGE GOVERNANCE & WASTE EXCHANGE SUMMARY REPORT\n");
        sb.append("Generated At,").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        sb.append("Village,").append(escapeCsv(village)).append("\n");
        sb.append("Office,").append(escapeCsv(dashboard.getOfficeName())).append("\n");
        sb.append("\n");

        sb.append("--- KEY PERFORMANCE INDICATORS ---\n");
        sb.append("Metric,Value,Unit\n");
        sb.append("Registered Households,").append(dashboard.getTotalRegisteredHouseholds()).append(",Households\n");
        sb.append("Active Waste Donors,").append(dashboard.getTotalActiveHouseholds()).append(",Households\n");
        sb.append("Total Verified Waste Collected,").append(dashboard.getTotalWasteCollectedKg()).append(",kg\n");
        sb.append("Traceable Compost Produced,").append(dashboard.getTotalTraceableCompostKg()).append(",kg\n");
        sb.append("Compost Distributed to Local Farmers,").append(dashboard.getTotalCompostDistributedKg()).append(",kg\n");
        sb.append("Participating Farmers,").append(dashboard.getParticipatingFarmersCount()).append(",Farmers\n");
        sb.append("Community Reward Points Awarded,").append(dashboard.getTotalPointsAwarded()).append(",Points\n");
        sb.append("Community Reward Points Redeemed,").append(dashboard.getTotalPointsRedeemed()).append(",Points\n");
        sb.append("\n");

        sb.append("--- WASTE CATEGORY BREAKDOWN ---\n");
        sb.append("Category,Total Weight (kg),Collections Count,Share (%)\n");
        for (PanchayatDashboardResponse.CategoryBreakdownItem item : dashboard.getWasteCategoryBreakdown()) {
            sb.append(escapeCsv(item.getCategoryDisplayName())).append(",")
                    .append(item.getTotalWeightKg()).append(",")
                    .append(item.getCollectionCount()).append(",")
                    .append(String.format(Locale.US, "%.1f", item.getPercentage())).append("%\n");
        }
        sb.append("\n");

        sb.append("--- MONTHLY COLLECTION TRENDS ---\n");
        sb.append("Month,Waste Collected (kg),Collections Count\n");
        for (PanchayatDashboardResponse.MonthlyTrendItem item : dashboard.getMonthlyTrends()) {
            sb.append(escapeCsv(item.getMonth())).append(",")
                    .append(item.getWasteCollectedKg()).append(",")
                    .append(item.getCollectionCount()).append("\n");
        }

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    private String resolveVillage(User user, String requestedVillage) {
        if (user.getRole() == UserRole.PANCHAYAT) {
            PanchayatProfile profile = panchayatProfileRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new BadRequestException("Panchayat profile not configured for user. Please contact administrator."));
            // Strictly enforce assigned village for Panchayat users
            return profile.getAssignedVillage();
        }

        // For ADMIN users
        if (requestedVillage != null && !requestedVillage.trim().isEmpty()) {
            return requestedVillage.trim();
        }

        List<String> villages = pickupRepository.findDistinctVillages();
        if (!villages.isEmpty()) {
            return villages.get(0);
        }

        return user.getVillage() != null ? user.getVillage() : "Greenfield";
    }

    private List<PanchayatDashboardResponse.CategoryBreakdownItem> buildCategoryBreakdown(String village, BigDecimal totalWeight) {
        List<Object[]> rawList = pickupRepository.findWasteBreakdownByCategoryAndVillage(village);
        List<PanchayatDashboardResponse.CategoryBreakdownItem> items = new ArrayList<>();

        double totalKg = totalWeight != null ? totalWeight.doubleValue() : 0.0;

        for (Object[] row : rawList) {
            WasteCategory cat = (WasteCategory) row[0];
            BigDecimal weight = (BigDecimal) row[1];
            Long count = (Long) row[2];

            double pct = totalKg > 0 ? (weight.doubleValue() / totalKg) * 100.0 : 0.0;
            items.add(new PanchayatDashboardResponse.CategoryBreakdownItem(
                    cat.name(),
                    cat.getDisplayName(),
                    weight,
                    count != null ? count : 0L,
                    Math.round(pct * 10.0) / 10.0
            ));
        }

        return items;
    }

    private List<PanchayatDashboardResponse.MonthlyTrendItem> buildMonthlyTrends(String village) {
        List<Object[]> rawList = pickupRepository.findMonthlyTrendsByVillage(village);
        List<PanchayatDashboardResponse.MonthlyTrendItem> items = new ArrayList<>();

        for (Object[] row : rawList) {
            String month = (String) row[0];
            BigDecimal weight = (BigDecimal) row[1];
            Long count = (Long) row[2];

            items.add(new PanchayatDashboardResponse.MonthlyTrendItem(
                    month,
                    weight,
                    count != null ? count : 0L
            ));
        }

        return items;
    }

    private String escapeCsv(String val) {
        if (val == null) return "";
        if (val.contains(",") || val.contains("\"") || val.contains("\n")) {
            return "\"" + val.replace("\"", "\"\"") + "\"";
        }
        return val;
    }

    private PanchayatProfileResponse mapToProfileResponse(PanchayatProfile p) {
        PanchayatProfileResponse r = new PanchayatProfileResponse();
        r.setId(p.getId());
        r.setUserId(p.getUser().getId());
        r.setFullName(p.getUser().getFullName());
        r.setEmail(p.getUser().getEmail());
        r.setPhoneNumber(p.getUser().getPhoneNumber());
        r.setAssignedVillage(p.getAssignedVillage());
        r.setOfficeName(p.getOfficeName());
        r.setDesignation(p.getDesignation());
        r.setCreatedAt(p.getCreatedAt());
        r.setUpdatedAt(p.getUpdatedAt());
        return r;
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

    private CompostDistributionResponse mapToDistributionResponse(CompostDistribution d) {
        CompostDistributionResponse r = new CompostDistributionResponse();
        r.setId(d.getId());
        r.setAllocationId(d.getCompostAllocation().getId());
        r.setRequestId(d.getCompostAllocation().getCompostRequest().getId());
        r.setFarmerId(d.getCompostAllocation().getCompostRequest().getFarmer().getId());
        r.setFarmerName(d.getCompostAllocation().getCompostRequest().getFarmer().getFullName());
        r.setFacilityName(d.getCompostAllocation().getCompostInventory().getFacility().getFacilityName());
        r.setBatchCode(d.getCompostAllocation().getCompostInventory().getCompostBatch().getBatchCode());
        r.setDispatchedQuantityKg(d.getDispatchedQuantityKg());
        r.setDeliveredQuantityKg(d.getDeliveredQuantityKg());
        r.setDispatchedAt(d.getDispatchedAt());
        r.setDeliveredAt(d.getDeliveredAt());
        r.setDeliveryAddress(d.getDeliveryAddress());
        r.setDeliveryStatus(d.getDeliveryStatus());
        r.setDeliveryStatusDisplay(d.getDeliveryStatus() != null ? d.getDeliveryStatus().getDisplayName() : null);
        r.setDeliveryRemarks(d.getDeliveryRemarks());
        r.setHandledByName(d.getHandledBy() != null ? d.getHandledBy().getFullName() : null);
        r.setCreatedAt(d.getCreatedAt());
        return r;
    }
}
