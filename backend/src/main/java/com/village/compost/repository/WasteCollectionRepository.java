package com.village.compost.repository;

import com.village.compost.entity.WasteCollection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WasteCollectionRepository extends JpaRepository<WasteCollection, Long> {

    List<WasteCollection> findByCollectorIdOrderByCollectedAtDesc(Long collectorId);

    boolean existsByPickupRequestId(Long pickupRequestId);

    Optional<WasteCollection> findByPickupRequestId(Long pickupRequestId);

    long countByCollectorId(Long collectorId);

    @Query("SELECT c FROM WasteCollection c WHERE c.collector.id = :collectorId " +
           "AND (LOWER(c.pickupRequest.household.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.pickupRequest.village) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.pickupRequest.pickupAddress) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR (c.collectionRemarks IS NOT NULL AND LOWER(c.collectionRemarks) LIKE LOWER(CONCAT('%', :search, '%')))) " +
           "ORDER BY c.collectedAt DESC")
    List<WasteCollection> searchCollectorHistory(
            @Param("collectorId") Long collectorId,
            @Param("search") String search
    );

    @Query("SELECT c FROM WasteCollection c WHERE c.id NOT IN (SELECT i.wasteCollection.id FROM FacilityWasteIntake i) ORDER BY c.collectedAt DESC")
    List<WasteCollection> findCollectionsAvailableForIntake();

    @Query("SELECT c FROM WasteCollection c WHERE LOWER(c.pickupRequest.village) = LOWER(:village) ORDER BY c.collectedAt DESC")
    List<WasteCollection> findByVillageOrderByCollectedAtDesc(@Param("village") String village);
}
