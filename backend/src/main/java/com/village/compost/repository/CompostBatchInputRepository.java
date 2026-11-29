package com.village.compost.repository;

import com.village.compost.entity.CompostBatchInput;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompostBatchInputRepository extends JpaRepository<CompostBatchInput, Long> {
    boolean existsByWasteIntakeId(Long wasteIntakeId);
    List<CompostBatchInput> findByCompostBatchId(Long batchId);
    List<CompostBatchInput> findByCompostBatchIdOrderByAddedAtAsc(Long batchId);
}
