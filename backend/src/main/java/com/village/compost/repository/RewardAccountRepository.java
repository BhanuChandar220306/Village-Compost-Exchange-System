package com.village.compost.repository;

import com.village.compost.entity.RewardAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RewardAccountRepository extends JpaRepository<RewardAccount, Long> {

    Optional<RewardAccount> findByHouseholdUserId(Long householdUserId);

    boolean existsByHouseholdUserId(Long householdUserId);

    @Query("SELECT COALESCE(SUM(ra.availablePoints), 0) FROM RewardAccount ra")
    Long sumTotalAvailablePoints();

    @Query("SELECT COALESCE(SUM(ra.lifetimeEarnedPoints), 0) FROM RewardAccount ra")
    Long sumTotalEarnedPoints();

    @Query("SELECT COALESCE(SUM(ra.lifetimeRedeemedPoints), 0) FROM RewardAccount ra")
    Long sumTotalRedeemedPoints();

    @Query("SELECT COALESCE(SUM(ra.lifetimeEarnedPoints), 0) FROM RewardAccount ra " +
           "JOIN ra.householdUser u " +
           "WHERE EXISTS (SELECT 1 FROM WastePickupRequest wpr WHERE wpr.household = u AND wpr.village = :village)")
    Long sumEarnedPointsByVillage(@Param("village") String village);

    @Query("SELECT COALESCE(SUM(ra.lifetimeRedeemedPoints), 0) FROM RewardAccount ra " +
           "JOIN ra.householdUser u " +
           "WHERE EXISTS (SELECT 1 FROM WastePickupRequest wpr WHERE wpr.household = u AND wpr.village = :village)")
    Long sumRedeemedPointsByVillage(@Param("village") String village);
}
