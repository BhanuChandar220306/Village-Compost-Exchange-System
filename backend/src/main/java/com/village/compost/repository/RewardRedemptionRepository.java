package com.village.compost.repository;

import com.village.compost.entity.RewardRedemption;
import com.village.compost.enums.RedemptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RewardRedemptionRepository extends JpaRepository<RewardRedemption, Long> {

    List<RewardRedemption> findByHouseholdUserIdOrderByRequestedAtDesc(Long householdUserId);

    List<RewardRedemption> findByHouseholdUserIdAndRedemptionStatusOrderByRequestedAtDesc(Long householdUserId, RedemptionStatus redemptionStatus);

    List<RewardRedemption> findAllByOrderByRequestedAtDesc();

    List<RewardRedemption> findByRedemptionStatusOrderByRequestedAtDesc(RedemptionStatus redemptionStatus);

    long countByRedemptionStatus(RedemptionStatus redemptionStatus);

    @Query("SELECT COUNT(rr) FROM RewardRedemption rr " +
           "JOIN rr.householdUser u " +
           "WHERE rr.redemptionStatus = :status AND EXISTS (SELECT 1 FROM WastePickupRequest wpr WHERE wpr.household = u AND wpr.village = :village)")
    long countByVillageAndStatus(@Param("village") String village, @Param("status") RedemptionStatus status);
}
