package com.village.compost.repository;

import com.village.compost.entity.WastePickupRequest;
import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.WasteCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface WastePickupRequestRepository extends JpaRepository<WastePickupRequest, Long> {

    List<WastePickupRequest> findByHouseholdIdOrderByCreatedAtDesc(Long householdId);

    List<WastePickupRequest> findByHouseholdIdAndStatusOrderByCreatedAtDesc(Long householdId, PickupStatus status);

    List<WastePickupRequest> findByStatusOrderByPreferredPickupDateAscCreatedAtAsc(PickupStatus status);

    List<WastePickupRequest> findByStatusAndVillageIgnoreCaseOrderByPreferredPickupDateAscCreatedAtAsc(PickupStatus status, String village);

    List<WastePickupRequest> findByStatusAndWasteCategoryOrderByPreferredPickupDateAscCreatedAtAsc(PickupStatus status, WasteCategory category);

    List<WastePickupRequest> findByStatusAndVillageIgnoreCaseAndWasteCategoryOrderByPreferredPickupDateAscCreatedAtAsc(PickupStatus status, String village, WasteCategory category);

    List<WastePickupRequest> findByCollectorIdOrderByCreatedAtDesc(Long collectorId);

    List<WastePickupRequest> findByCollectorIdAndStatusOrderByCreatedAtDesc(Long collectorId, PickupStatus status);

    long countByHouseholdId(Long householdId);

    long countByHouseholdIdAndStatus(Long householdId, PickupStatus status);

    long countByStatus(PickupStatus status);

    long countByCollectorIdAndStatus(Long collectorId, PickupStatus status);

    @Query("SELECT COALESCE(SUM(c.actualQuantity), 0) FROM WasteCollection c WHERE c.pickupRequest.household.id = :householdId")
    BigDecimal sumTotalWasteDonatedByHouseholdId(@Param("householdId") Long householdId);

    @Query("SELECT COALESCE(SUM(c.actualQuantity), 0) FROM WasteCollection c WHERE c.collector.id = :collectorId")
    BigDecimal sumTotalWasteCollectedByCollectorId(@Param("collectorId") Long collectorId);

    @Query("SELECT DISTINCT r.village FROM WastePickupRequest r WHERE r.village IS NOT NULL ORDER BY r.village ASC")
    List<String> findDistinctVillages();

    long countByVillageIgnoreCase(String village);

    long countByVillageIgnoreCaseAndStatus(String village, PickupStatus status);

    @Query("SELECT COUNT(DISTINCT r.household.id) FROM WastePickupRequest r WHERE LOWER(r.village) = LOWER(:village)")
    long countDistinctHouseholdsByVillage(@Param("village") String village);

    @Query("SELECT COUNT(DISTINCT r.household.id) FROM WastePickupRequest r WHERE LOWER(r.village) = LOWER(:village) AND r.status = 'COLLECTED'")
    long countActiveHouseholdsByVillage(@Param("village") String village);

    @Query("SELECT COALESCE(SUM(c.actualQuantity), 0) FROM WasteCollection c WHERE LOWER(c.pickupRequest.village) = LOWER(:village)")
    BigDecimal sumTotalWasteCollectedByVillage(@Param("village") String village);

    @Query("SELECT r.wasteCategory, COALESCE(SUM(c.actualQuantity), 0), COUNT(c.id) " +
           "FROM WasteCollection c JOIN c.pickupRequest r " +
           "WHERE LOWER(r.village) = LOWER(:village) " +
           "GROUP BY r.wasteCategory " +
           "ORDER BY SUM(c.actualQuantity) DESC")
    List<Object[]> findWasteBreakdownByCategoryAndVillage(@Param("village") String village);

    @Query("SELECT TO_CHAR(c.collectedAt, 'YYYY-MM'), COALESCE(SUM(c.actualQuantity), 0), COUNT(c.id) " +
           "FROM WasteCollection c JOIN c.pickupRequest r " +
           "WHERE LOWER(r.village) = LOWER(:village) " +
           "GROUP BY TO_CHAR(c.collectedAt, 'YYYY-MM') " +
           "ORDER BY TO_CHAR(c.collectedAt, 'YYYY-MM') ASC")
    List<Object[]> findMonthlyTrendsByVillage(@Param("village") String village);
}
