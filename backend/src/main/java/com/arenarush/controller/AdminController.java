package com.arenarush.controller;

import com.arenarush.entity.Booking;
import com.arenarush.entity.User;
import com.arenarush.repository.BookingRepository;
import com.arenarush.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard() {
        List<Booking> all = bookingRepository.findAllByOrderByCreatedAtDesc();
        long confirmed = all.stream().filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED).count();
        long cancelled = all.stream().filter(b -> b.getStatus() == Booking.BookingStatus.CANCELLED).count();
        double revenue = all.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .mapToDouble(Booking::getAmount).sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBookings", all.size());
        stats.put("confirmedBookings", confirmed);
        stats.put("cancelledBookings", cancelled);
        stats.put("totalRevenue", revenue);
        stats.put("totalUsers", userRepository.count());
        stats.put("recentBookings", all.stream().limit(10).toList());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/bookings/{id}/cancel")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long id) {
        Booking booking = bookingRepository.findById(id).orElseThrow();
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);
        return ResponseEntity.ok().build();
    }
}
