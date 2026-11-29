package com.village.compost.repository;

import com.village.compost.entity.FarmerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FarmerProfileRepository extends JpaRepository<FarmerProfile, Long> {
    Optional<FarmerProfile> findByUserId(Long userId);
    Optional<FarmerProfile> findByUserEmail(String email);
    boolean existsByUserId(Long userId);
}
