package com.village.compost.repository;

import com.village.compost.entity.CompostQualityInspection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompostQualityInspectionRepository extends JpaRepository<CompostQualityInspection, Long> {
    Optional<CompostQualityInspection> findByCertificateCode(String certificateCode);
    boolean existsByCertificateCode(String certificateCode);
    List<CompostQualityInspection> findByCompostBatchIdOrderByInspectionDateDesc(Long batchId);
    List<CompostQualityInspection> findByCertificateCodeIsNotNullOrderByInspectionDateDesc();
    long countByInspectionResult(com.village.compost.enums.InspectionResult inspectionResult);
    boolean existsByCompostBatchIdAndInspectionResult(Long batchId, com.village.compost.enums.InspectionResult inspectionResult);
    Optional<CompostQualityInspection> findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(Long batchId, com.village.compost.enums.InspectionResult inspectionResult);
}
