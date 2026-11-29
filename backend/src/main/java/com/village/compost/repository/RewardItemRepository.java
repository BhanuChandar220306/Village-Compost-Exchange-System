package com.village.compost.repository;

import com.village.compost.entity.RewardItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RewardItemRepository extends JpaRepository<RewardItem, Long> {

    List<RewardItem> findByActiveTrueOrderByPointsRequiredAsc();

    List<RewardItem> findByActiveTrueAndCategoryOrderByPointsRequiredAsc(String category);

    List<RewardItem> findAllByOrderByCreatedAtDesc();
}
