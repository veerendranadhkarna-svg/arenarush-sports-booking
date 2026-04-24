package com.arenarush.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

public class BookingDto {

    @Data
    public static class CreateRequest {
        private Long sportId;
        private LocalDate bookingDate;
        private LocalTime startTime;
    }

    @Data
    public static class PaymentVerifyRequest {
        private Long bookingId;
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private String razorpaySignature;
    }

    @Data
    public static class BookingResponse {
        private Long id;
        private String sportName;
        private String sportImage;
        private LocalDate bookingDate;
        private LocalTime startTime;
        private LocalTime endTime;
        private Double amount;
        private String status;
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private String createdAt;
    }
}
