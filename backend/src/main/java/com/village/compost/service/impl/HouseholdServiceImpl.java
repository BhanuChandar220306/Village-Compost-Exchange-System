package com.village.compost.service.impl;

import com.village.compost.dto.request.CreatePickupRequest;
import com.village.compost.dto.response.HouseholdDashboardResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.entity.User;
import com.village.compost.entity.WastePickupRequest;
import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.UserRole;
import com.village.compost.enums.UserStatus;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.exception.UnauthorizedException;
import com.village.compost.repository.UserRepository;
import com.village.compost.repository.WastePickupRequestRepository;
import com.village.compost.service.HouseholdService;
import com.village.compost.service.PickupMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HouseholdServiceImpl implements HouseholdService {

    private final UserRepository userRepository;
    private final WastePickupRequestRepository pickupRepository;
    private final PickupMapper pickupMapper;

    public HouseholdServiceImpl(
            UserRepository userRepository,
            WastePickupRequestRepository pickupRepository,
            PickupMapper pickupMapper
    ) {
        this.userRepository = userRepository;
        this.pickupRepository = pickupRepository;
        this.pickupMapper = pickupMapper;
    }

    private User getAuthenticatedHousehold(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadRequestException("User account is not active.");
        }

        if (user.getRole() != UserRole.HOUSEHOLD && user.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException("Only registered households can perform this operation.");
        }

        return user;
    }

    @Override
    @Transactional
    public WastePickupResponse createPickupRequest(String householdEmail, CreatePickupRequest request) {
        User household = getAuthenticatedHousehold(householdEmail);

        WastePickupRequest entity = new WastePickupRequest();
        entity.setHousehold(household);
        entity.setWasteCategory(request.getWasteCategory());
        entity.setEstimatedQuantity(request.getEstimatedQuantity());
        entity.setDescription(request.getDescription());
        entity.setPickupAddress(request.getPickupAddress().trim());
        entity.setVillage(request.getVillage().trim());
        entity.setPreferredPickupDate(request.getPreferredPickupDate());
        entity.setPreferredPickupTime(request.getPreferredPickupTime().trim());
        entity.setAdditionalNotes(request.getAdditionalNotes());
        entity.setStatus(PickupStatus.PENDING);

        WastePickupRequest saved = pickupRepository.save(entity);

        if (household.getVillage() == null || household.getVillage().trim().isEmpty()) {
            household.setVillage(request.getVillage().trim());
            userRepository.save(household);
        }

        return pickupMapper.toPickupResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WastePickupResponse> getHouseholdPickups(String householdEmail, PickupStatus status) {
        User household = getAuthenticatedHousehold(householdEmail);

        List<WastePickupRequest> list;
        if (status != null) {
            list = pickupRepository.findByHouseholdIdAndStatusOrderByCreatedAtDesc(household.getId(), status);
        } else {
            list = pickupRepository.findByHouseholdIdOrderByCreatedAtDesc(household.getId());
        }

        return list.stream().map(pickupMapper::toPickupResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public WastePickupResponse getPickupById(String householdEmail, Long pickupId) {
        User household = getAuthenticatedHousehold(householdEmail);

        WastePickupRequest request = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup request not found with id: " + pickupId));

        if (!request.getHousehold().getId().equals(household.getId()) && household.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException("Access denied. You can only view your own pickup requests.");
        }

        return pickupMapper.toPickupResponse(request);
    }

    @Override
    @Transactional
    public WastePickupResponse cancelPickupRequest(String householdEmail, Long pickupId) {
        User household = getAuthenticatedHousehold(householdEmail);

        WastePickupRequest request = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup request not found with id: " + pickupId));

        if (!request.getHousehold().getId().equals(household.getId()) && household.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException("Access denied. You can only cancel your own pickup requests.");
        }

        if (request.getStatus() != PickupStatus.PENDING) {
            throw new BadRequestException("Only requests in PENDING status can be cancelled. Current status is " + request.getStatus());
        }

        request.setStatus(PickupStatus.CANCELLED);
        WastePickupRequest updated = pickupRepository.save(request);

        return pickupMapper.toPickupResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public HouseholdDashboardResponse getDashboardStats(String householdEmail) {
        User household = getAuthenticatedHousehold(householdEmail);
        Long userId = household.getId();

        HouseholdDashboardResponse stats = new HouseholdDashboardResponse();
        
        BigDecimal totalDonated = pickupRepository.sumTotalWasteDonatedByHouseholdId(userId);
        stats.setTotalWasteDonatedKg(totalDonated != null ? totalDonated : BigDecimal.ZERO);

        stats.setTotalPickupRequests(pickupRepository.countByHouseholdId(userId));
        stats.setPendingPickups(pickupRepository.countByHouseholdIdAndStatus(userId, PickupStatus.PENDING));
        stats.setAssignedPickups(pickupRepository.countByHouseholdIdAndStatus(userId, PickupStatus.ASSIGNED));
        stats.setInProgressPickups(pickupRepository.countByHouseholdIdAndStatus(userId, PickupStatus.IN_PROGRESS));
        stats.setCompletedPickups(pickupRepository.countByHouseholdIdAndStatus(userId, PickupStatus.COLLECTED));
        stats.setCancelledPickups(pickupRepository.countByHouseholdIdAndStatus(userId, PickupStatus.CANCELLED));

        List<WastePickupRequest> recent = pickupRepository.findByHouseholdIdOrderByCreatedAtDesc(userId)
                .stream()
                .limit(5)
                .toList();

        stats.setRecentPickups(recent.stream().map(pickupMapper::toPickupResponse).collect(Collectors.toList()));

        return stats;
    }
}
