package com.village.compost.repository;

import com.village.compost.entity.VillageDistance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VillageDistanceRepository extends JpaRepository<VillageDistance, Long> {

    @Query("SELECT d FROM VillageDistance d WHERE d.active = true AND " +
           "((LOWER(d.sourceVillage) = LOWER(:villageA) AND LOWER(d.destinationVillage) = LOWER(:villageB)) OR " +
           "(LOWER(d.sourceVillage) = LOWER(:villageB) AND LOWER(d.destinationVillage) = LOWER(:villageA)))")
    Optional<VillageDistance> findDistanceBetween(@Param("villageA") String villageA, @Param("villageB") String villageB);

    List<VillageDistance> findAllByOrderBySourceVillageAsc();

    boolean existsBySourceVillageIgnoreCaseAndDestinationVillageIgnoreCase(String sourceVillage, String destinationVillage);
}
