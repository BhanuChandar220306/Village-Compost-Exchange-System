package com.village.compost.repository;

import com.village.compost.entity.CompostMonitoringRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompostMonitoringRecordRepository extends JpaRepository<CompostMonitoringRecord, Long> {
    List<CompostMonitoringRecord> findByCompostBatchIdOrderByRecordedAtAsc(Long batchId);
    List<CompostMonitoringRecord> findByCompostBatchIdOrderByRecordedAtDesc(Long batchId);
}
