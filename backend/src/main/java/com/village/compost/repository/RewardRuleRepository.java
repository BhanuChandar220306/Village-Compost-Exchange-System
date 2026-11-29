package com.village.compost.repository;

import com.village.compost.entity.RewardRule;
import com.village.compost.enums.WasteCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RewardRuleRepository extends JpaRepository<RewardRule, Long> {

    Optional<RewardRule> findByWasteCategoryAndActiveTrue(WasteCategory wasteCategory);

    Optional<RewardRule> findByWasteCategory(WasteCategory wasteCategory);

    boolean existsByWasteCategory(WasteCategory wasteCategory);

    List<RewardRule> findByActiveTrue();

    List<RewardRule> findAllByOrderByCreatedAtDesc();
}
