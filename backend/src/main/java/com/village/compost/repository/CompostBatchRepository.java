package com.village.compost.repository;

import com.village.compost.entity.CompostBatch;
import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompostBatchRepository extends JpaRepository<CompostBatch, Long> {
    Optional<CompostBatch> findByBatchCode(String batchCode);
    boolean existsByBatchCode(String batchCode);
    List<CompostBatch> findAllByOrderByCreatedAtDesc();
    List<CompostBatch> findByCompostFacilityIdOrderByCreatedAtDesc(Long facilityId);
    List<CompostBatch> findByCurrentStage(BatchStage stage);
    List<CompostBatch> findByBatchStatus(BatchStatus status);
    long countByBatchStatus(BatchStatus status);
    long countByCurrentStage(BatchStage stage);

    @Query("SELECT COALESCE(SUM(b.actualCompostOutputKg), 0) FROM CompostBatch b WHERE b.batchStatus = 'COMPLETED'")
    BigDecimal sumTotalProducedCompostKg();

    @Query("SELECT COALESCE(SUM(b.wasteInputQuantityKg), 0) FROM CompostBatch b")
    BigDecimal sumTotalWasteInputQuantityKg();

    @Query("SELECT COALESCE(SUM(b.actualCompostOutputKg), 0) FROM CompostBatch b " +
           "WHERE b.batchStatus = 'COMPLETED' AND EXISTS (" +
           "  SELECT 1 FROM CompostBatchInput bi " +
           "  JOIN bi.wasteIntake fi " +
           "  JOIN fi.wasteCollection c " +
           "  JOIN c.pickupRequest r " +
           "  WHERE bi.compostBatch = b AND LOWER(r.village) = LOWER(:village)" +
           ")")
    BigDecimal sumProducedCompostByVillage(@org.springframework.data.repository.query.Param("village") String village);
}
