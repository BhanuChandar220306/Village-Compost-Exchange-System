package com.village.compost.repository;

import com.village.compost.entity.CompostDistribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompostDistributionRepository extends JpaRepository<CompostDistribution, Long> {

    List<CompostDistribution> findByCompostAllocationCompostRequestFarmerIdOrderByCreatedAtDesc(Long farmerId);

    List<CompostDistribution> findAllByOrderByCreatedAtDesc();

    Optional<CompostDistribution> findByCompostAllocationId(Long allocationId);

    @Query("SELECT COALESCE(SUM(d.deliveredQuantityKg), 0) FROM CompostDistribution d WHERE d.compostAllocation.compostRequest.farmer.id = :farmerId AND d.deliveryStatus = 'DELIVERED'")
    BigDecimal sumDeliveredKgByFarmerId(@Param("farmerId") Long farmerId);

    @Query("SELECT COALESCE(SUM(d.deliveredQuantityKg), 0) FROM CompostDistribution d WHERE d.deliveryStatus = 'DELIVERED'")
    BigDecimal sumTotalDeliveredKg();

    @Query("SELECT COALESCE(SUM(d.deliveredQuantityKg), 0) FROM CompostDistribution d WHERE LOWER(d.compostAllocation.compostRequest.village) = LOWER(:village) AND d.deliveryStatus = 'DELIVERED'")
    BigDecimal sumDeliveredKgByVillage(@Param("village") String village);

    @Query("SELECT d FROM CompostDistribution d WHERE LOWER(d.compostAllocation.compostRequest.village) = LOWER(:village) ORDER BY d.createdAt DESC")
    List<CompostDistribution> findByVillageOrderByCreatedAtDesc(@Param("village") String village);

    @Query("SELECT COUNT(DISTINCT d.compostAllocation.compostRequest.farmer.id) FROM CompostDistribution d WHERE LOWER(d.compostAllocation.compostRequest.village) = LOWER(:village)")
    long countDistinctFarmersByVillage(@Param("village") String village);
}
