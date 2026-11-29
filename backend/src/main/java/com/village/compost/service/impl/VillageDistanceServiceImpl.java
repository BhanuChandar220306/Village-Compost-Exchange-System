package com.village.compost.service.impl;

import com.village.compost.dto.request.CreateVillageDistanceRequest;
import com.village.compost.dto.request.UpdateVillageDistanceRequest;
import com.village.compost.dto.response.VillageDistanceResponse;
import com.village.compost.entity.VillageDistance;
import com.village.compost.exception.DuplicateResourceException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.VillageDistanceRepository;
import com.village.compost.service.VillageDistanceService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VillageDistanceServiceImpl implements VillageDistanceService {

    private final VillageDistanceRepository distanceRepository;

    public VillageDistanceServiceImpl(VillageDistanceRepository distanceRepository) {
        this.distanceRepository = distanceRepository;
    }

    @Override
    @Transactional
    public VillageDistanceResponse createDistance(CreateVillageDistanceRequest request) {
        String src = request.getSourceVillage().trim();
        String dest = request.getDestinationVillage().trim();

        if (distanceRepository.existsBySourceVillageIgnoreCaseAndDestinationVillageIgnoreCase(src, dest) ||
            distanceRepository.existsBySourceVillageIgnoreCaseAndDestinationVillageIgnoreCase(dest, src)) {
            throw new DuplicateResourceException("Distance mapping between " + src + " and " + dest + " already exists.");
        }

        VillageDistance distance = new VillageDistance();
        distance.setSourceVillage(src);
        distance.setDestinationVillage(dest);
        distance.setDistanceKm(request.getDistanceKm());
        distance.setActive(request.getActive() != null ? request.getActive() : true);

        VillageDistance saved = distanceRepository.save(distance);
        return mapToDistanceResponse(saved);
    }

    @Override
    @Transactional
    public VillageDistanceResponse updateDistance(Long id, UpdateVillageDistanceRequest request) {
        VillageDistance distance = distanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Village distance record not found with ID: " + id));

        distance.setDistanceKm(request.getDistanceKm());
        if (request.getActive() != null) {
            distance.setActive(request.getActive());
        }

        VillageDistance updated = distanceRepository.save(distance);
        return mapToDistanceResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VillageDistanceResponse> getAllDistances() {
        return distanceRepository.findAllByOrderBySourceVillageAsc().stream()
                .map(this::mapToDistanceResponse)
                .collect(Collectors.toList());
    }

    private VillageDistanceResponse mapToDistanceResponse(VillageDistance d) {
        VillageDistanceResponse r = new VillageDistanceResponse();
        r.setId(d.getId());
        r.setSourceVillage(d.getSourceVillage());
        r.setDestinationVillage(d.getDestinationVillage());
        r.setDistanceKm(d.getDistanceKm());
        r.setActive(d.getActive());
        r.setCreatedAt(d.getCreatedAt());
        r.setUpdatedAt(d.getUpdatedAt());
        return r;
    }
}
