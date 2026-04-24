package com.arenarush.repository;

import com.arenarush.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findBySportIdAndBookingDateOrderByStartTime(Long sportId, LocalDate date);

    @Query("SELECT b FROM Booking b WHERE b.sport.id = :sportId AND b.bookingDate = :date AND b.startTime = :startTime AND b.status != 'CANCELLED' AND b.status != 'REFUNDED'")
    List<Booking> findActiveBookingBySlot(@Param("sportId") Long sportId,
                                          @Param("date") LocalDate date,
                                          @Param("startTime") LocalTime startTime);

    List<Booking> findByStatusOrderByCreatedAtDesc(Booking.BookingStatus status);

    List<Booking> findAllByOrderByCreatedAtDesc();
}
