package com.village.compost.service.impl;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.entity.*;
import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;
import com.village.compost.enums.InspectionResult;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.*;
import com.village.compost.service.CompostBatchService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CompostBatchServiceImpl implements CompostBatchService {

    private final CompostBatchRepository batchRepository;
    private final CompostFacilityRepository facilityRepository;
    private final FacilityWasteIntakeRepository intakeRepository;
    private final CompostBatchInputRepository batchInputRepository;
    private final CompostMonitoringRecordRepository monitoringRepository;
    private final CompostQualityInspectionRepository inspectionRepository;
    private final CompostInventoryRepository inventoryRepository;
    private final UserRepository userRepository;

    public CompostBatchServiceImpl(
            CompostBatchRepository batchRepository,
            CompostFacilityRepository facilityRepository,
            FacilityWasteIntakeRepository intakeRepository,
            CompostBatchInputRepository batchInputRepository,
            CompostMonitoringRecordRepository monitoringRepository,
            CompostQualityInspectionRepository inspectionRepository,
            CompostInventoryRepository inventoryRepository,
            UserRepository userRepository
    ) {
        this.batchRepository = batchRepository;
        this.facilityRepository = facilityRepository;
        this.intakeRepository = intakeRepository;
        this.batchInputRepository = batchInputRepository;
        this.monitoringRepository = monitoringRepository;
        this.inspectionRepository = inspectionRepository;
        this.inventoryRepository = inventoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public CompostBatchResponse createBatch(CreateBatchRequest request, Long userId) {
        CompostFacility facility = facilityRepository.findById(request.getFacilityId())
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + request.getFacilityId()));

        if (!facility.isActive()) {
            throw new BadRequestException("Cannot create batch at inactive facility: " + facility.getFacilityName());
        }

        User creator = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        String batchCode = generateBatchCode(facility.getFacilityCode());

        CompostBatch batch = new CompostBatch();
        batch.setBatchCode(batchCode);
        batch.setCompostFacility(facility);
        batch.setCreatedBy(creator);
        batch.setBatchName(request.getBatchName().trim());
        batch.setCurrentStage(BatchStage.WASTE_RECEIVED);
        batch.setBatchStatus(BatchStatus.ACTIVE);
        batch.setStartDate(request.getStartDate() != null ? request.getStartDate() : LocalDate.now());
        batch.setExpectedCompletionDate(request.getExpectedCompletionDate() != null ? request.getExpectedCompletionDate() : batch.getStartDate().plusDays(45));
        batch.setNotes(request.getNotes());
        batch.setWasteInputQuantityKg(BigDecimal.ZERO);

        CompostBatch savedBatch = batchRepository.save(batch);

        BigDecimal totalWasteInput = BigDecimal.ZERO;
        if (request.getWasteIntakeIds() != null && !request.getWasteIntakeIds().isEmpty()) {
            for (Long intakeId : request.getWasteIntakeIds()) {
                FacilityWasteIntake intake = intakeRepository.findById(intakeId)
                        .orElseThrow(() -> new ResourceNotFoundException("Waste intake not found with ID: " + intakeId));

                if (Boolean.TRUE.equals(intake.getConsumed())) {
                    throw new BadRequestException("Waste intake ID " + intakeId + " has already been used in a batch.");
                }

                if (!intake.getFacility().getId().equals(facility.getId())) {
                    throw new BadRequestException("Waste intake ID " + intakeId + " belongs to a different facility.");
                }

                CompostBatchInput batchInput = new CompostBatchInput();
                batchInput.setCompostBatch(savedBatch);
                batchInput.setWasteIntake(intake);
                batchInput.setQuantityKg(intake.getReceivedQuantityKg());
                batchInput.setAddedAt(LocalDateTime.now());
                batchInput.setAddedBy(creator);

                batchInputRepository.save(batchInput);
                intake.setConsumed(true);
                intakeRepository.save(intake);

                totalWasteInput = totalWasteInput.add(intake.getReceivedQuantityKg());
            }
        }

        savedBatch.setWasteInputQuantityKg(totalWasteInput);

        // Estimate finished compost yield (~35% of organic waste input)
        if (request.getEstimatedCompostOutputKg() != null && request.getEstimatedCompostOutputKg().compareTo(BigDecimal.ZERO) > 0) {
            savedBatch.setEstimatedCompostOutputKg(request.getEstimatedCompostOutputKg());
        } else if (totalWasteInput.compareTo(BigDecimal.ZERO) > 0) {
            savedBatch.setEstimatedCompostOutputKg(totalWasteInput.multiply(BigDecimal.valueOf(0.35)).setScale(2, RoundingMode.HALF_UP));
        }

        savedBatch = batchRepository.save(savedBatch);
        return mapToBatchResponse(savedBatch);
    }

    @Override
    @Transactional(readOnly = true)
    public CompostBatchDetailResponse getBatchDetail(Long batchId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        List<CompostBatchInput> inputs = batchInputRepository.findByCompostBatchIdOrderByAddedAtAsc(batchId);
        List<CompostMonitoringRecord> monitoringRecords = monitoringRepository.findByCompostBatchIdOrderByRecordedAtDesc(batchId);
        List<CompostQualityInspection> inspections = inspectionRepository.findByCompostBatchIdOrderByInspectionDateDesc(batchId);
        Optional<CompostInventory> inventoryOpt = inventoryRepository.findByCompostBatchId(batchId);

        CompostBatchDetailResponse detail = new CompostBatchDetailResponse();
        detail.setId(batch.getId());
        detail.setBatchCode(batch.getBatchCode());
        detail.setFacilityId(batch.getCompostFacility().getId());
        detail.setFacilityName(batch.getCompostFacility().getFacilityName());
        detail.setFacilityCode(batch.getCompostFacility().getFacilityCode());
        detail.setCreatedByName(batch.getCreatedBy() != null ? batch.getCreatedBy().getFullName() : null);
        detail.setBatchName(batch.getBatchName());
        detail.setWasteInputQuantityKg(batch.getWasteInputQuantityKg());
        detail.setEstimatedCompostOutputKg(batch.getEstimatedCompostOutputKg());
        detail.setActualCompostOutputKg(batch.getActualCompostOutputKg());
        detail.setCurrentStage(batch.getCurrentStage());
        detail.setBatchStatus(batch.getBatchStatus());
        detail.setStartDate(batch.getStartDate());
        detail.setExpectedCompletionDate(batch.getExpectedCompletionDate());
        detail.setActualCompletionDate(batch.getActualCompletionDate());
        detail.setNotes(batch.getNotes());
        detail.setCreatedAt(batch.getCreatedAt());
        detail.setUpdatedAt(batch.getUpdatedAt());

        detail.setInputs(inputs.stream().map(this::mapToInputResponse).collect(Collectors.toList()));
        detail.setMonitoringRecords(monitoringRecords.stream().map(this::mapToMonitoringResponse).collect(Collectors.toList()));
        detail.setInspections(inspections.stream().map(this::mapToInspectionResponse).collect(Collectors.toList()));
        detail.setInventory(inventoryOpt.map(this::mapToInventoryResponse).orElse(null));

        return detail;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostBatchResponse> getAllBatches(Long facilityId, BatchStage stage, BatchStatus status) {
        List<CompostBatch> batches;
        if (facilityId != null) {
            batches = batchRepository.findByCompostFacilityIdOrderByCreatedAtDesc(facilityId);
        } else {
            batches = batchRepository.findAllByOrderByCreatedAtDesc();
        }

        return batches.stream()
                .filter(b -> stage == null || b.getCurrentStage() == stage)
                .filter(b -> status == null || b.getBatchStatus() == status)
                .map(this::mapToBatchResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CompostBatchDetailResponse addInputsToBatch(Long batchId, AddBatchInputsRequest request, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() == BatchStatus.COMPLETED) {
            throw new BadRequestException("Cannot add waste inputs to a COMPLETED batch.");
        }
        if (batch.getBatchStatus() == BatchStatus.ON_HOLD) {
            throw new BadRequestException("Cannot add waste inputs to a batch that is ON_HOLD.");
        }
        if (batch.getCurrentStage() != BatchStage.WASTE_RECEIVED && batch.getCurrentStage() != BatchStage.MIXING) {
            throw new BadRequestException("Inputs can only be added during WASTE_RECEIVED or MIXING stage. Current stage: " + batch.getCurrentStage());
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        BigDecimal additionalWaste = BigDecimal.ZERO;
        for (Long intakeId : request.getWasteIntakeIds()) {
            FacilityWasteIntake intake = intakeRepository.findById(intakeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Waste intake not found with ID: " + intakeId));

            if (Boolean.TRUE.equals(intake.getConsumed())) {
                throw new BadRequestException("Waste intake ID " + intakeId + " has already been used in another batch.");
            }

            if (!intake.getFacility().getId().equals(batch.getCompostFacility().getId())) {
                throw new BadRequestException("Waste intake ID " + intakeId + " belongs to a different facility.");
            }

            CompostBatchInput input = new CompostBatchInput();
            input.setCompostBatch(batch);
            input.setWasteIntake(intake);
            input.setQuantityKg(intake.getReceivedQuantityKg());
            input.setAddedAt(LocalDateTime.now());
            input.setAddedBy(user);

            batchInputRepository.save(input);
            intake.setConsumed(true);
            intakeRepository.save(intake);

            additionalWaste = additionalWaste.add(intake.getReceivedQuantityKg());
        }

        BigDecimal newTotal = (batch.getWasteInputQuantityKg() != null ? batch.getWasteInputQuantityKg() : BigDecimal.ZERO).add(additionalWaste);
        batch.setWasteInputQuantityKg(newTotal);
        batch.setEstimatedCompostOutputKg(newTotal.multiply(BigDecimal.valueOf(0.35)).setScale(2, RoundingMode.HALF_UP));
        batchRepository.save(batch);

        return getBatchDetail(batchId);
    }

    @Override
    @Transactional
    public CompostBatchResponse updateBatchStage(Long batchId, UpdateBatchStageRequest request, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() == BatchStatus.ON_HOLD) {
            throw new BadRequestException("Batch is currently ON_HOLD. Please resume it before changing stages.");
        }
        if (batch.getCurrentStage() == BatchStage.COMPLETED) {
            throw new BadRequestException("Batch is already COMPLETED.");
        }

        BatchStage targetStage = request.getTargetStage();

        if (targetStage == BatchStage.COMPLETED) {
            throw new BadRequestException("To complete a batch, please use the completion endpoint with final output weight.");
        }

        batch.setCurrentStage(targetStage);
        if (request.getNotes() != null && !request.getNotes().isBlank()) {
            batch.setNotes((batch.getNotes() != null ? batch.getNotes() + "\n" : "") +
                    "[" + targetStage + "] " + request.getNotes().trim());
        }

        CompostBatch updated = batchRepository.save(batch);
        return mapToBatchResponse(updated);
    }

    @Override
    @Transactional
    public CompostBatchResponse holdBatch(Long batchId, String reason, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() == BatchStatus.COMPLETED) {
            throw new BadRequestException("Cannot hold a completed batch.");
        }

        batch.setBatchStatus(BatchStatus.ON_HOLD);
        if (reason != null && !reason.isBlank()) {
            batch.setNotes((batch.getNotes() != null ? batch.getNotes() + "\n" : "") +
                    "[ON_HOLD] Reason: " + reason.trim());
        }

        CompostBatch updated = batchRepository.save(batch);
        return mapToBatchResponse(updated);
    }

    @Override
    @Transactional
    public CompostBatchResponse resumeBatch(Long batchId, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() != BatchStatus.ON_HOLD) {
            throw new BadRequestException("Batch is not on hold.");
        }

        boolean hasApprovedInspection = inspectionRepository.existsByCompostBatchIdAndInspectionResult(batchId, InspectionResult.APPROVED);
        if (hasApprovedInspection) {
            batch.setBatchStatus(BatchStatus.QUALITY_APPROVED);
        } else {
            batch.setBatchStatus(BatchStatus.ACTIVE);
        }

        CompostBatch updated = batchRepository.save(batch);
        return mapToBatchResponse(updated);
    }

    @Override
    @Transactional
    public CompostBatchResponse completeBatch(Long batchId, CompleteBatchRequest request, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() == BatchStatus.COMPLETED) {
            throw new BadRequestException("Batch is already marked as COMPLETED.");
        }

        // Quality check requirement: batch must have at least one approved quality inspection
        boolean hasApprovedInspection = inspectionRepository.existsByCompostBatchIdAndInspectionResult(batchId, InspectionResult.APPROVED);
        if (!hasApprovedInspection) {
            throw new BadRequestException("Cannot complete batch without an APPROVED quality inspection & certificate.");
        }

        batch.setActualCompostOutputKg(request.getActualCompostOutputKg());
        batch.setCurrentStage(BatchStage.COMPLETED);
        batch.setBatchStatus(BatchStatus.COMPLETED);
        batch.setActualCompletionDate(LocalDate.now());

        if (request.getNotes() != null && !request.getNotes().isBlank()) {
            batch.setNotes((batch.getNotes() != null ? batch.getNotes() + "\n" : "") +
                    "[COMPLETED] Output: " + request.getActualCompostOutputKg() + " kg. " + request.getNotes().trim());
        }

        CompostBatch saved = batchRepository.save(batch);

        // Update or Create CompostInventory
        CompostInventory inventory = inventoryRepository.findByCompostBatchId(batchId)
                .orElse(new CompostInventory());

        inventory.setFacility(saved.getCompostFacility());
        inventory.setCompostBatch(saved);
        inventory.setTotalProducedKg(request.getActualCompostOutputKg());
        inventory.setAvailableQuantityKg(request.getActualCompostOutputKg());
        inventory.setReservedQuantityKg(BigDecimal.ZERO);
        inventory.setDistributedQuantityKg(BigDecimal.ZERO);

        inventoryRepository.save(inventory);

        return mapToBatchResponse(saved);
    }

    @Override
    @Transactional
    public CompostMonitoringResponse recordMonitoring(Long batchId, CreateMonitoringRequest request, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        if (batch.getBatchStatus() == BatchStatus.COMPLETED) {
            throw new BadRequestException("Cannot add monitoring records to a completed batch.");
        }

        User recorder = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        CompostMonitoringRecord record = new CompostMonitoringRecord();
        record.setCompostBatch(batch);
        record.setTemperatureCelsius(request.getTemperatureCelsius());
        record.setMoisturePercentage(request.getMoisturePercentage());
        record.setRecordedAt(request.getRecordedAt() != null ? request.getRecordedAt() : LocalDateTime.now());
        record.setRecordedBy(recorder);
        record.setRemarks(request.getRemarks());
        record.setMonitoringMethod(request.getMonitoringMethod() != null ? request.getMonitoringMethod() : "Manual Probe");

        CompostMonitoringRecord saved = monitoringRepository.save(record);
        return mapToMonitoringResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostMonitoringResponse> getMonitoringRecords(Long batchId) {
        if (!batchRepository.existsById(batchId)) {
            throw new ResourceNotFoundException("Compost batch not found with ID: " + batchId);
        }
        return monitoringRepository.findByCompostBatchIdOrderByRecordedAtDesc(batchId).stream()
                .map(this::mapToMonitoringResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CompostInspectionResponse recordInspection(Long batchId, CreateInspectionRequest request, Long userId) {
        CompostBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost batch not found with ID: " + batchId));

        User inspector = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Inspector user not found with ID: " + userId));

        CompostQualityInspection inspection = new CompostQualityInspection();
        inspection.setCompostBatch(batch);
        inspection.setInspectedBy(inspector);
        inspection.setInspectionDate(LocalDateTime.now());
        inspection.setAppearance(request.getAppearance());
        inspection.setSmell(request.getSmell());
        inspection.setTexture(request.getTexture());
        inspection.setMoisturePercentage(request.getMoisturePercentage());
        inspection.setTemperatureCelsius(request.getTemperatureCelsius());
        inspection.setQualityScore(request.getQualityScore());
        inspection.setInspectionResult(request.getInspectionResult());
        inspection.setRemarks(request.getRemarks());

        if (request.getInspectionResult() == InspectionResult.APPROVED) {
            String certificateCode = generateCertificateCode(batch.getCompostFacility().getFacilityCode());
            inspection.setCertificateCode(certificateCode);
            batch.setBatchStatus(BatchStatus.QUALITY_APPROVED);
            batch.setCurrentStage(BatchStage.QUALITY_CHECK);
        } else {
            batch.setBatchStatus(BatchStatus.QUALITY_REJECTED);
        }

        batchRepository.save(batch);
        CompostQualityInspection saved = inspectionRepository.save(inspection);

        return mapToInspectionResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostInspectionResponse> getInspections(Long batchId) {
        if (!batchRepository.existsById(batchId)) {
            throw new ResourceNotFoundException("Compost batch not found with ID: " + batchId);
        }
        return inspectionRepository.findByCompostBatchIdOrderByInspectionDateDesc(batchId).stream()
                .map(this::mapToInspectionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CompostInspectionResponse getCertificateByCode(String certificateCode) {
        CompostQualityInspection inspection = inspectionRepository.findByCertificateCode(certificateCode)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found for code: " + certificateCode));
        return mapToInspectionResponse(inspection);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostInspectionResponse> getAllCertificates() {
        return inspectionRepository.findByCertificateCodeIsNotNullOrderByInspectionDateDesc().stream()
                .map(this::mapToInspectionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostInventoryResponse> getInventory(Long facilityId) {
        List<CompostInventory> inventories;
        if (facilityId != null) {
            inventories = inventoryRepository.findByFacilityIdOrderByLastUpdatedAtDesc(facilityId);
        } else {
            inventories = inventoryRepository.findAllByOrderByLastUpdatedAtDesc();
        }
        return inventories.stream().map(this::mapToInventoryResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FacilityDashboardStatsResponse getDashboardStats() {
        long totalFacilities = facilityRepository.count();
        long activeFacilities = facilityRepository.countByActiveTrue();
        BigDecimal totalWasteReceived = intakeRepository.sumTotalReceivedQuantityKg();
        BigDecimal totalWasteInBatches = batchRepository.sumTotalWasteInputQuantityKg();
        long activeBatches = batchRepository.countByBatchStatus(BatchStatus.ACTIVE);
        long completedBatches = batchRepository.countByBatchStatus(BatchStatus.COMPLETED);
        BigDecimal totalCompostProduced = batchRepository.sumTotalProducedCompostKg();
        BigDecimal availableInventory = inventoryRepository.sumTotalAvailableQuantityKg();
        long totalInspections = inspectionRepository.count();
        long approvedCertificates = inspectionRepository.countByInspectionResult(InspectionResult.APPROVED);

        Map<String, Long> batchesByStage = new LinkedHashMap<>();
        for (BatchStage stage : BatchStage.values()) {
            batchesByStage.put(stage.name(), batchRepository.countByCurrentStage(stage));
        }

        FacilityDashboardStatsResponse stats = new FacilityDashboardStatsResponse();
        stats.setTotalFacilities(totalFacilities);
        stats.setActiveFacilities(activeFacilities);
        stats.setTotalWasteReceivedKg(totalWasteReceived);
        stats.setTotalWasteInBatchesKg(totalWasteInBatches);
        stats.setActiveBatchesCount(activeBatches);
        stats.setCompletedBatchesCount(completedBatches);
        stats.setTotalCompostProducedKg(totalCompostProduced);
        stats.setAvailableInventoryKg(availableInventory);
        stats.setTotalInspectionsCount(totalInspections);
        stats.setApprovedCertificatesCount(approvedCertificates);
        stats.setBatchesByStage(batchesByStage);

        return stats;
    }

    private String generateBatchCode(String facilityCode) {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String suffix = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        return "CB-" + facilityCode.toUpperCase() + "-" + dateStr + "-" + suffix;
    }

    private String generateCertificateCode(String facilityCode) {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String suffix = UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        return "QC-" + facilityCode.toUpperCase() + "-" + dateStr + "-" + suffix;
    }

    private CompostBatchResponse mapToBatchResponse(CompostBatch batch) {
        Optional<CompostQualityInspection> approvedInspection = inspectionRepository
                .findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(batch.getId(), InspectionResult.APPROVED);

        CompostBatchResponse res = new CompostBatchResponse();
        res.setId(batch.getId());
        res.setBatchCode(batch.getBatchCode());
        res.setFacilityId(batch.getCompostFacility().getId());
        res.setFacilityName(batch.getCompostFacility().getFacilityName());
        res.setCreatedByName(batch.getCreatedBy() != null ? batch.getCreatedBy().getFullName() : null);
        res.setBatchName(batch.getBatchName());
        res.setWasteInputQuantityKg(batch.getWasteInputQuantityKg());
        res.setEstimatedCompostOutputKg(batch.getEstimatedCompostOutputKg());
        res.setActualCompostOutputKg(batch.getActualCompostOutputKg());
        res.setCurrentStage(batch.getCurrentStage());
        res.setBatchStatus(batch.getBatchStatus());
        res.setStartDate(batch.getStartDate());
        res.setExpectedCompletionDate(batch.getExpectedCompletionDate());
        res.setActualCompletionDate(batch.getActualCompletionDate());
        res.setNotes(batch.getNotes());
        res.setCertificateCode(approvedInspection.map(CompostQualityInspection::getCertificateCode).orElse(null));
        res.setQualityScore(approvedInspection.map(CompostQualityInspection::getQualityScore).orElse(null));
        res.setInspectionResult(approvedInspection.map(CompostQualityInspection::getInspectionResult).orElse(null));
        res.setCreatedAt(batch.getCreatedAt());
        res.setUpdatedAt(batch.getUpdatedAt());
        return res;
    }

    private CompostBatchInputResponse mapToInputResponse(CompostBatchInput input) {
        FacilityWasteIntake intake = input.getWasteIntake();
        WasteCollection col = intake != null ? intake.getWasteCollection() : null;
        CompostBatchInputResponse res = new CompostBatchInputResponse();
        res.setId(input.getId());
        res.setWasteIntakeId(intake != null ? intake.getId() : null);
        res.setWasteCollectionId(col != null ? col.getId() : null);
        res.setWasteCategory(col != null && col.getPickupRequest() != null ? col.getPickupRequest().getWasteCategory() : null);
        res.setHouseholdVillage(col != null && col.getPickupRequest() != null ? col.getPickupRequest().getVillage() : null);
        res.setQuantityKg(input.getQuantityKg());
        res.setAddedAt(input.getAddedAt());
        res.setAddedByName(input.getAddedBy() != null ? input.getAddedBy().getFullName() : null);
        return res;
    }

    private CompostMonitoringResponse mapToMonitoringResponse(CompostMonitoringRecord record) {
        CompostMonitoringResponse res = new CompostMonitoringResponse();
        res.setId(record.getId());
        res.setBatchId(record.getCompostBatch().getId());
        res.setBatchCode(record.getCompostBatch().getBatchCode());
        res.setTemperatureCelsius(record.getTemperatureCelsius());
        res.setMoisturePercentage(record.getMoisturePercentage());
        res.setRecordedAt(record.getRecordedAt());
        res.setRecordedByName(record.getRecordedBy() != null ? record.getRecordedBy().getFullName() : null);
        res.setRemarks(record.getRemarks());
        res.setMonitoringMethod(record.getMonitoringMethod());
        res.setCreatedAt(record.getCreatedAt());
        return res;
    }

    private CompostInspectionResponse mapToInspectionResponse(CompostQualityInspection inspection) {
        CompostInspectionResponse res = new CompostInspectionResponse();
        res.setId(inspection.getId());
        res.setBatchId(inspection.getCompostBatch().getId());
        res.setBatchCode(inspection.getCompostBatch().getBatchCode());
        res.setFacilityName(inspection.getCompostBatch().getCompostFacility().getFacilityName());
        res.setInspectedByName(inspection.getInspectedBy() != null ? inspection.getInspectedBy().getFullName() : null);
        res.setInspectionDate(inspection.getInspectionDate());
        res.setAppearance(inspection.getAppearance());
        res.setSmell(inspection.getSmell());
        res.setTexture(inspection.getTexture());
        res.setMoisturePercentage(inspection.getMoisturePercentage());
        res.setTemperatureCelsius(inspection.getTemperatureCelsius());
        res.setQualityScore(inspection.getQualityScore());
        res.setInspectionResult(inspection.getInspectionResult());
        res.setRemarks(inspection.getRemarks());
        res.setCertificateCode(inspection.getCertificateCode());
        res.setCreatedAt(inspection.getCreatedAt());
        return res;
    }

    private CompostInventoryResponse mapToInventoryResponse(CompostInventory inv) {
        Optional<CompostQualityInspection> approvedInspection = inspectionRepository
                .findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(inv.getCompostBatch().getId(), InspectionResult.APPROVED);

        CompostInventoryResponse res = new CompostInventoryResponse();
        res.setId(inv.getId());
        res.setFacilityId(inv.getFacility().getId());
        res.setFacilityName(inv.getFacility().getFacilityName());
        res.setFacilityCode(inv.getFacility().getFacilityCode());
        res.setBatchId(inv.getCompostBatch().getId());
        res.setBatchCode(inv.getCompostBatch().getBatchCode());
        res.setCertificateCode(approvedInspection.map(CompostQualityInspection::getCertificateCode).orElse(null));
        res.setQualityScore(approvedInspection.map(CompostQualityInspection::getQualityScore).orElse(null));
        res.setTotalProducedKg(inv.getTotalProducedKg());
        res.setAvailableQuantityKg(inv.getAvailableQuantityKg());
        res.setReservedQuantityKg(inv.getReservedQuantityKg());
        res.setDistributedQuantityKg(inv.getDistributedQuantityKg());
        res.setLastUpdatedAt(inv.getLastUpdatedAt());
        res.setCreatedAt(inv.getCreatedAt());
        return res;
    }
}
