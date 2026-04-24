package com.arenarush.repository;

import com.arenarush.entity.Sport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SportRepository extends JpaRepository<Sport, Long> {
    List<Sport> findByActiveTrue();
}
