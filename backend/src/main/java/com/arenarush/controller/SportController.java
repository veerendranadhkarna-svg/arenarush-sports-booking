package com.arenarush.controller;

import com.arenarush.entity.Sport;
import com.arenarush.repository.SportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sports")
@RequiredArgsConstructor
public class SportController {

    private final SportRepository sportRepository;

    @GetMapping
    public ResponseEntity<List<Sport>> getAllSports() {
        return ResponseEntity.ok(sportRepository.findByActiveTrue());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Sport> addSport(@RequestBody Sport sport) {
        return ResponseEntity.ok(sportRepository.save(sport));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Sport> updateSport(@PathVariable Long id, @RequestBody Sport sport) {
        sport.setId(id);
        return ResponseEntity.ok(sportRepository.save(sport));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSport(@PathVariable Long id) {
        Sport sport = sportRepository.findById(id).orElseThrow();
        sport.setActive(false);
        sportRepository.save(sport);
        return ResponseEntity.ok().build();
    }
}
