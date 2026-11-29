package com.village.compost.service;

import com.village.compost.dto.request.ConfirmAllocationRequest;
import com.village.compost.dto.request.DeliverDistributionRequest;
import com.village.compost.dto.request.DispatchDistributionRequest;
import com.village.compost.dto.request.RejectCompostRequest;
import com.village.compost.dto.response.*;
import com.village.compost.enums.CompostRequestStatus;

import java.util.List;

public interface CompostAllocationService {
    List<CompostRequestResponse> getAllRequests(CompostRequestStatus status);
    CompostRequestResponse getRequestById(Long requestId);
    CompostRequestResponse approveRequest(Long requestId, Long adminUserId);
    CompostRequestResponse rejectRequest(Long requestId, RejectCompostRequest request, Long adminUserId);

    List<AllocationRecommendationResponse> recommendAllocations(Long requestId);
    CompostAllocationResponse confirmAllocation(ConfirmAllocationRequest request, Long adminUserId);
    List<CompostAllocationResponse> getAllAllocations();

    List<CompostDistributionResponse> getAllDistributions();
    CompostDistributionResponse dispatchDistribution(Long distributionId, DispatchDistributionRequest request, Long adminUserId);
    CompostDistributionResponse deliverDistribution(Long distributionId, DeliverDistributionRequest request, Long adminUserId);

    DemandAnalyticsResponse getDemandAnalytics();
}
