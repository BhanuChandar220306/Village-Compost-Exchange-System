package com.village.compost.service;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;

import java.util.List;

public interface CompostBatchService {
    CompostBatchResponse createBatch(CreateBatchRequest request, Long userId);
    CompostBatchDetailResponse getBatchDetail(Long batchId);
    List<CompostBatchResponse> getAllBatches(Long facilityId, BatchStage stage, BatchStatus status);
    CompostBatchDetailResponse addInputsToBatch(Long batchId, AddBatchInputsRequest request, Long userId);
    CompostBatchResponse updateBatchStage(Long batchId, UpdateBatchStageRequest request, Long userId);
    CompostBatchResponse holdBatch(Long batchId, String reason, Long userId);
    CompostBatchResponse resumeBatch(Long batchId, Long userId);
    CompostBatchResponse completeBatch(Long batchId, CompleteBatchRequest request, Long userId);

    CompostMonitoringResponse recordMonitoring(Long batchId, CreateMonitoringRequest request, Long userId);
    List<CompostMonitoringResponse> getMonitoringRecords(Long batchId);

    CompostInspectionResponse recordInspection(Long batchId, CreateInspectionRequest request, Long userId);
    List<CompostInspectionResponse> getInspections(Long batchId);
    CompostInspectionResponse getCertificateByCode(String certificateCode);
    List<CompostInspectionResponse> getAllCertificates();

    List<CompostInventoryResponse> getInventory(Long facilityId);
    FacilityDashboardStatsResponse getDashboardStats();
}
