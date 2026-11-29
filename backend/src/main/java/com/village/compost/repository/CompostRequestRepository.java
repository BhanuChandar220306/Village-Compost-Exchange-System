package com.village.compost.repository;

import com.village.compost.entity.CompostRequest;
import com.village.compost.enums.CompostRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface CompostRequestRepository extends JpaRepository<CompostRequest, Long> {

    List<CompostRequest> findByFarmerIdOrderByRequestedAtDesc(Long farmerId);

    List<CompostRequest> findAllByOrderByRequestedAtDesc();

    List<CompostRequest> findByRequestStatusOrderByRequestedAtDesc(CompostRequestStatus status);

    long countByRequestStatus(CompostRequestStatus status);

    long countByFarmerId(Long farmerId);

    @Query("SELECT COALESCE(SUM(r.requestedQuantityKg), 0) FROM CompostRequest r")
    BigDecimal sumTotalRequestedKg();

    @Query("SELECT COALESCE(SUM(r.allocatedQuantityKg), 0) FROM CompostRequest r")
    BigDecimal sumTotalAllocatedKg();

    @Query("SELECT r.village, SUM(r.requestedQuantityKg), COUNT(r) FROM CompostRequest r GROUP BY r.village ORDER BY SUM(r.requestedQuantityKg) DESC")
    List<Object[]> getDemandByVillage();

    @Query("SELECT r.cropType, SUM(r.requestedQuantityKg), COUNT(r) FROM CompostRequest r GROUP BY r.cropType ORDER BY SUM(r.requestedQuantityKg) DESC")
    List<Object[]> getDemandByCrop();

    @Query("SELECT r.requestStatus, COUNT(r), COALESCE(SUM(r.requestedQuantityKg), 0) FROM CompostRequest r GROUP BY r.requestStatus")
    List<Object[]> getRequestStatusBreakdown();

    @Query("SELECT FUNCTION('to_char', r.requestedAt, 'YYYY-MM'), SUM(r.requestedQuantityKg), COUNT(r) FROM CompostRequest r GROUP BY FUNCTION('to_char', r.requestedAt, 'YYYY-MM') ORDER BY FUNCTION('to_char', r.requestedAt, 'YYYY-MM') ASC")
    List<Object[]> getMonthlyDemandTrend();
}
