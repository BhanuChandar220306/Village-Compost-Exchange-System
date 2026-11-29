package com.village.compost.repository;

import com.village.compost.entity.CompostAllocation;
import com.village.compost.enums.CompostAllocationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface CompostAllocationRepository extends JpaRepository<CompostAllocation, Long> {

    List<CompostAllocation> findByCompostRequestIdOrderByAllocatedAtDesc(Long requestId);

    List<CompostAllocation> findByCompostRequestFarmerIdOrderByAllocatedAtDesc(Long farmerId);

    List<CompostAllocation> findAllByOrderByAllocatedAtDesc();

    long countByCompostRequestFarmerId(Long farmerId);

    long countByCompostRequestFarmerIdAndAllocationStatus(Long farmerId, CompostAllocationStatus status);

    @Query("SELECT COALESCE(SUM(a.allocatedQuantityKg), 0) FROM CompostAllocation a WHERE a.compostRequest.farmer.id = :farmerId AND a.allocationStatus != 'CANCELLED'")
    BigDecimal sumAllocatedKgByFarmerId(@Param("farmerId") Long farmerId);

    @Query("SELECT COALESCE(SUM(a.allocatedQuantityKg), 0) FROM CompostAllocation a WHERE a.allocationStatus != 'CANCELLED'")
    BigDecimal sumTotalAllocatedKg();
}
