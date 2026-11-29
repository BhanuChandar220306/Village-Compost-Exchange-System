package com.village.compost.service.impl;

import com.village.compost.dto.request.CompleteCollectionRequest;
import com.village.compost.dto.response.CollectorDashboardResponse;
import com.village.compost.dto.response.WasteCollectionResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.entity.User;
import com.village.compost.entity.WasteCollection;
import com.village.compost.entity.WastePickupRequest;
import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.UserRole;
import com.village.compost.enums.UserStatus;
import com.village.compost.enums.WasteCategory;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.exception.UnauthorizedException;
import com.village.compost.repository.UserRepository;
import com.village.compost.repository.WasteCollectionRepository;
import com.village.compost.repository.WastePickupRequestRepository;
import com.village.compost.service.CollectorService;
import com.village.compost.service.PickupMapper;
import com.village.compost.service.RewardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CollectorServiceImpl implements CollectorService {

    private final UserRepository userRepository;
    private final WastePickupRequestRepository pickupRepository;
    private final WasteCollectionRepository collectionRepository;
    private final PickupMapper pickupMapper;
    private final RewardService rewardService;

    public CollectorServiceImpl(
            UserRepository userRepository,
            WastePickupRequestRepository pickupRepository,
            WasteCollectionRepository collectionRepository,
            PickupMapper pickupMapper,
            RewardService rewardService
    ) {
        this.userRepository = userRepository;
        this.pickupRepository = pickupRepository;
        this.collectionRepository = collectionRepository;
        this.pickupMapper = pickupMapper;
        this.rewardService = rewardService;
    }

    private User getAuthenticatedCollector(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadRequestException("Collector account is not active.");
        }

        if (user.getRole() != UserRole.COLLECTOR && user.getRole() != UserRole.ADMIN) {
            throw new UnauthorizedException("Only registered waste collectors can perform this operation.");
        }

        return user;
    }

    @Override
    @Transactional(readOnly = true)
    public List<WastePickupResponse> getAvailablePickups(String village, WasteCategory category) {
        String cleanVillage = (village != null && !village.trim().isEmpty()) ? village.trim() : null;

        List<WastePickupRequest> list;
        if (cleanVillage != null && category != null) {
            list = pickupRepository.findByStatusAndVillageIgnoreCaseAndWasteCategoryOrderByPreferredPickupDateAscCreatedAtAsc(
                    PickupStatus.PENDING, cleanVillage, category
            );
        } else if (cleanVillage != null) {
            list = pickupRepository.findByStatusAndVillageIgnoreCaseOrderByPreferredPickupDateAscCreatedAtAsc(
                    PickupStatus.PENDING, cleanVillage
            );
        } else if (category != null) {
            list = pickupRepository.findByStatusAndWasteCategoryOrderByPreferredPickupDateAscCreatedAtAsc(
                    PickupStatus.PENDING, category
            );
        } else {
            list = pickupRepository.findByStatusOrderByPreferredPickupDateAscCreatedAtAsc(PickupStatus.PENDING);
        }

        return list.stream().map(pickupMapper::toPickupResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WastePickupResponse> getAssignedPickups(String collectorEmail, PickupStatus status) {
        User collector = getAuthenticatedCollector(collectorEmail);

        List<WastePickupRequest> list;
        if (status != null) {
            list = pickupRepository.findByCollectorIdAndStatusOrderByCreatedAtDesc(collector.getId(), status);
        } else {
            // Return both ASSIGNED and IN_PROGRESS by default
            list = pickupRepository.findByCollectorIdOrderByCreatedAtDesc(collector.getId())
                    .stream()
                    .filter(r -> r.getStatus() == PickupStatus.ASSIGNED || r.getStatus() == PickupStatus.IN_PROGRESS)
                    .toList();
        }

        return list.stream().map(pickupMapper::toPickupResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public WastePickupResponse acceptPickup(String collectorEmail, Long pickupId) {
        User collector = getAuthenticatedCollector(collectorEmail);

        WastePickupRequest request = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup request not found with id: " + pickupId));

        // Concurrency and state validation
        if (request.getStatus() != PickupStatus.PENDING || request.getCollector() != null) {
            throw new BadRequestException("This pickup request has already been claimed or is no longer available (current status: " + request.getStatus() + ").");
        }

        request.setCollector(collector);
        request.setStatus(PickupStatus.ASSIGNED);

        WastePickupRequest updated = pickupRepository.save(request);
        return pickupMapper.toPickupResponse(updated);
    }

    @Override
    @Transactional
    public WastePickupResponse startPickup(String collectorEmail, Long pickupId) {
        User collector = getAuthenticatedCollector(collectorEmail);

        WastePickupRequest request = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup request not found with id: " + pickupId));

        if (request.getCollector() == null || (!request.getCollector().getId().equals(collector.getId()) && collector.getRole() != UserRole.ADMIN)) {
            throw new UnauthorizedException("You can only start collection for requests assigned to your route.");
        }

        if (request.getStatus() != PickupStatus.ASSIGNED) {
            throw new BadRequestException("Cannot start collection. Current status is " + request.getStatus() + ". Expected status: ASSIGNED");
        }

        request.setStatus(PickupStatus.IN_PROGRESS);
        WastePickupRequest updated = pickupRepository.save(request);

        return pickupMapper.toPickupResponse(updated);
    }

    @Override
    @Transactional
    public WastePickupResponse completePickup(String collectorEmail, Long pickupId, CompleteCollectionRequest requestDto) {
        User collector = getAuthenticatedCollector(collectorEmail);

        WastePickupRequest request = pickupRepository.findById(pickupId)
                .orElseThrow(() -> new ResourceNotFoundException("Pickup request not found with id: " + pickupId));

        if (request.getCollector() == null || (!request.getCollector().getId().equals(collector.getId()) && collector.getRole() != UserRole.ADMIN)) {
            throw new UnauthorizedException("You can only complete collections assigned to you.");
        }

        if (request.getStatus() != PickupStatus.IN_PROGRESS && request.getStatus() != PickupStatus.ASSIGNED) {
            throw new BadRequestException("Cannot complete collection. Current status is " + request.getStatus() + ". Must be ASSIGNED or IN_PROGRESS.");
        }

        if (collectionRepository.existsByPickupRequestId(pickupId)) {
            throw new BadRequestException("A collection record already exists for this pickup request.");
        }

        WasteCollection collection = new WasteCollection();
        collection.setPickupRequest(request);
        collection.setCollector(collector);
        collection.setActualQuantity(requestDto.getActualQuantity());
        collection.setCollectionRemarks(requestDto.getCollectionRemarks());
        collection.setCollectedAt(LocalDateTime.now());

        WasteCollection savedCollection = collectionRepository.save(collection);

        request.setStatus(PickupStatus.COLLECTED);
        request.setCollection(savedCollection);

        WastePickupRequest updated = pickupRepository.save(request);

        // Award community reward points to household for verified waste collection
        rewardService.awardCollectionPoints(savedCollection);

        return pickupMapper.toPickupResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WasteCollectionResponse> getCollectionHistory(String collectorEmail, String search) {
        User collector = getAuthenticatedCollector(collectorEmail);

        List<WasteCollection> list;
        if (search != null && !search.trim().isEmpty()) {
            list = collectionRepository.searchCollectorHistory(collector.getId(), search.trim());
        } else {
            list = collectionRepository.findByCollectorIdOrderByCollectedAtDesc(collector.getId());
        }

        return list.stream().map(pickupMapper::toCollectionResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CollectorDashboardResponse getDashboardStats(String collectorEmail) {
        User collector = getAuthenticatedCollector(collectorEmail);
        Long collectorId = collector.getId();

        CollectorDashboardResponse stats = new CollectorDashboardResponse();
        stats.setAvailablePickups(pickupRepository.countByStatus(PickupStatus.PENDING));
        stats.setAssignedPickups(pickupRepository.countByCollectorIdAndStatus(collectorId, PickupStatus.ASSIGNED));
        stats.setInProgressPickups(pickupRepository.countByCollectorIdAndStatus(collectorId, PickupStatus.IN_PROGRESS));
        stats.setCompletedPickups(pickupRepository.countByCollectorIdAndStatus(collectorId, PickupStatus.COLLECTED));

        BigDecimal totalCollected = pickupRepository.sumTotalWasteCollectedByCollectorId(collectorId);
        stats.setTotalWasteCollectedKg(totalCollected != null ? totalCollected : BigDecimal.ZERO);

        // Active assigned pickups
        List<WastePickupRequest> active = pickupRepository.findByCollectorIdOrderByCreatedAtDesc(collectorId)
                .stream()
                .filter(r -> r.getStatus() == PickupStatus.ASSIGNED || r.getStatus() == PickupStatus.IN_PROGRESS)
                .limit(5)
                .toList();
        stats.setActiveAssignedPickups(active.stream().map(pickupMapper::toPickupResponse).collect(Collectors.toList()));

        // Recent collections
        List<WasteCollection> recentCollections = collectionRepository.findByCollectorIdOrderByCollectedAtDesc(collectorId)
                .stream()
                .limit(5)
                .toList();
        stats.setRecentCollections(recentCollections.stream().map(pickupMapper::toCollectionResponse).collect(Collectors.toList()));

        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAvailableVillages() {
        return pickupRepository.findDistinctVillages();
    }
}
