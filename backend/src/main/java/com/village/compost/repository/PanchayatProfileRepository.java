package com.village.compost.repository;

import com.village.compost.entity.PanchayatProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PanchayatProfileRepository extends JpaRepository<PanchayatProfile, Long> {

    Optional<PanchayatProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    List<PanchayatProfile> findByAssignedVillageIgnoreCase(String assignedVillage);

    List<PanchayatProfile> findAllByOrderByCreatedAtDesc();
}
