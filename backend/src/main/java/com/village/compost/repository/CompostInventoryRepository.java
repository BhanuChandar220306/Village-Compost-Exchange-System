package com.village.compost.repository;

import com.village.compost.entity.CompostInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompostInventoryRepository extends JpaRepository<CompostInventory, Long> {
    Optional<CompostInventory> findByCompostBatchId(Long batchId);
    List<CompostInventory> findByFacilityIdOrderByLastUpdatedAtDesc(Long facilityId);
    List<CompostInventory> findAllByOrderByLastUpdatedAtDesc();

    @Query("SELECT COALESCE(SUM(inv.availableQuantityKg), 0) FROM CompostInventory inv")
    BigDecimal sumTotalAvailableQuantityKg();

    @Query("SELECT COALESCE(SUM(inv.totalProducedKg), 0) FROM CompostInventory inv")
    BigDecimal sumTotalProducedQuantityKg();
}
