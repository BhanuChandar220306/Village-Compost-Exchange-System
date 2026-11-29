package com.village.compost.repository;

import com.village.compost.entity.FacilityWasteIntake;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface FacilityWasteIntakeRepository extends JpaRepository<FacilityWasteIntake, Long> {
    boolean existsByWasteCollectionId(Long wasteCollectionId);
    Optional<FacilityWasteIntake> findByWasteCollectionId(Long wasteCollectionId);
    List<FacilityWasteIntake> findByFacilityIdOrderByReceivedAtDesc(Long facilityId);
    List<FacilityWasteIntake> findByFacilityIdAndConsumedFalseOrderByReceivedAtAsc(Long facilityId);
    List<FacilityWasteIntake> findAllByOrderByReceivedAtDesc();

    @Query("SELECT COALESCE(SUM(i.receivedQuantityKg), 0) FROM FacilityWasteIntake i")
    BigDecimal sumTotalReceivedQuantityKg();
}
