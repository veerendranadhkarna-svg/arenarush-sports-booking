package com.arenarush.controller;

import com.arenarush.dto.BookingDto;
import com.arenarush.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody BookingDto.CreateRequest request) {
        return ResponseEntity.ok(bookingService.createBookingOrder(userDetails.getUsername(), request));
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<BookingDto.BookingResponse> verifyPayment(
            @RequestBody BookingDto.PaymentVerifyRequest request) {
        return ResponseEntity.ok(bookingService.verifyAndConfirmPayment(request));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingDto.BookingResponse>> myBookings(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(bookingService.getUserBookings(userDetails.getUsername()));
    }

    @GetMapping("/slots")
    public ResponseEntity<List<Map<String, Object>>> getSlots(
            @RequestParam Long sportId,
            @RequestParam String date) {
        return ResponseEntity.ok(bookingService.getSlotAvailability(sportId, date));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        bookingService.cancelBooking(id, userDetails.getUsername());
        return ResponseEntity.ok().build();
    }
}
