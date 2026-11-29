package com.village.compost.repository;

import com.village.compost.entity.RewardTransaction;
import com.village.compost.enums.RewardTransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {

    List<RewardTransaction> findByHouseholdUserIdOrderByTransactionDateDescCreatedAtDesc(Long householdUserId);

    boolean existsBySourceCollectionIdAndTransactionType(Long sourceCollectionId, RewardTransactionType transactionType);

    List<RewardTransaction> findAllByOrderByTransactionDateDescCreatedAtDesc();
}
