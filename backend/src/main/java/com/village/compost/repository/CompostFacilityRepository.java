package com.village.compost.repository;

import com.village.compost.entity.CompostFacility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompostFacilityRepository extends JpaRepository<CompostFacility, Long> {
    Optional<CompostFacility> findByFacilityCode(String code);
    boolean existsByFacilityCode(String code);
    boolean existsByFacilityCodeIgnoreCase(String code);
    List<CompostFacility> findByActiveTrueOrderByCreatedAtDesc();
    List<CompostFacility> findAllByOrderByCreatedAtDesc();
    List<CompostFacility> findByActiveTrueOrderByFacilityNameAsc();
    List<CompostFacility> findAllByOrderByFacilityNameAsc();
    long countByActiveTrue();
}
