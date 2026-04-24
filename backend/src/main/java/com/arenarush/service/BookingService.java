package com.arenarush.service;

import com.arenarush.dto.BookingDto;
import com.arenarush.entity.Booking;
import com.arenarush.entity.Sport;
import com.arenarush.entity.User;
import com.arenarush.repository.BookingRepository;
import com.arenarush.repository.SportRepository;
import com.arenarush.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SportRepository sportRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private boolean isRazorpayConfigured() {
        return razorpayKeyId != null && !razorpayKeyId.isBlank()
                && !razorpayKeyId.startsWith("YOUR_")
                && razorpayKeySecret != null && !razorpayKeySecret.isBlank()
                && !razorpayKeySecret.startsWith("YOUR_");
    }

    public Map<String, Object> createBookingOrder(String email, BookingDto.CreateRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Sport sport = sportRepository.findById(request.getSportId())
                .orElseThrow(() -> new RuntimeException("Sport not found"));

        List<Booking> existing = bookingRepository.findActiveBookingBySlot(
                sport.getId(), request.getBookingDate(), request.getStartTime());
        if (!existing.isEmpty()) {
            throw new RuntimeException("This slot is already booked. Please choose the next available hour.");
        }

        String orderId = createRazorpayOrder(400);
        boolean isMock = orderId.startsWith("order_MOCK_");

        Booking booking = Booking.builder()
                .user(user)
                .sport(sport)
                .bookingDate(request.getBookingDate())
                .startTime(request.getStartTime())
                .endTime(request.getStartTime().plusHours(1))
                .amount(400.0)
                .status(Booking.BookingStatus.PENDING)
                .razorpayOrderId(orderId)
                .build();
        bookingRepository.save(booking);

        Map<String, Object> response = new HashMap<>();
        response.put("bookingId", booking.getId());
        response.put("orderId", orderId);
        response.put("amount", 40000);
        response.put("currency", "INR");
        response.put("keyId", isRazorpayConfigured() ? razorpayKeyId : "");
        response.put("mockMode", isMock);
        return response;
    }

    private String createRazorpayOrder(int amountInRupees) {
        if (!isRazorpayConfigured()) {
            System.out.println("=================================================");
            System.out.println("WARNING: Razorpay keys not configured.");
            System.out.println("Running in MOCK payment mode for testing.");
            System.out.println("To enable real payments:");
            System.out.println("  1. Sign up at https://razorpay.com");
            System.out.println("  2. Go to Settings > API Keys > Generate Test Key");
            System.out.println("  3. Update razorpay.key.id and razorpay.key.secret");
            System.out.println("     in application.properties");
            System.out.println("=================================================");
            return "order_MOCK_" + System.currentTimeMillis();
        }

        try {
            String credentials = razorpayKeyId.trim() + ":" + razorpayKeySecret.trim();
            String encoded = Base64.getEncoder().encodeToString(
                    credentials.getBytes(StandardCharsets.UTF_8));

            String body = "{\"amount\":" + (amountInRupees * 100)
                    + ",\"currency\":\"INR\",\"receipt\":\"arenarush_"
                    + System.currentTimeMillis() + "\"}";

            java.net.URL url = new java.net.URL("https://api.razorpay.com/v1/orders");
            java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Authorization", "Basic " + encoded);
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(10000);
            conn.setDoOutput(true);
            conn.getOutputStream().write(body.getBytes(StandardCharsets.UTF_8));

            int status = conn.getResponseCode();
            if (status == 401) {
                throw new RuntimeException(
                    "Razorpay API key invalid (401 Unauthorized). " +
                    "Get Test keys from razorpay.com > Settings > API Keys");
            }

            Scanner scanner = new Scanner(conn.getInputStream(), StandardCharsets.UTF_8);
            StringBuilder sb = new StringBuilder();
            while (scanner.hasNext()) sb.append(scanner.nextLine());
            String json = sb.toString();

            int start = json.indexOf("\"id\":\"") + 6;
            int end = json.indexOf("\"", start);
            return json.substring(start, end);
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Razorpay connection failed: " + e.getMessage());
        }
    }

    public BookingDto.BookingResponse verifyAndConfirmPayment(BookingDto.PaymentVerifyRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        boolean isMock = request.getRazorpayOrderId() != null
                && request.getRazorpayOrderId().startsWith("order_MOCK_");

        if (!isMock) {
            String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
            boolean valid = verifySignature(payload, request.getRazorpaySignature());
            if (!valid) throw new RuntimeException("Payment verification failed");
        }

        booking.setRazorpayPaymentId(
                isMock ? "pay_MOCK_" + System.currentTimeMillis() : request.getRazorpayPaymentId());
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        emailService.sendBookingConfirmation(booking);
        return toResponse(booking);
    }

    private boolean verifySignature(String data, String signature) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec key = new SecretKeySpec(
                    razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(key);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) hex.append(String.format("%02x", b));
            return hex.toString().equals(signature);
        } catch (Exception e) {
            return false;
        }
    }

    public List<BookingDto.BookingResponse> getUserBookings(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public List<Map<String, Object>> getSlotAvailability(Long sportId, String date) {
        java.time.LocalDate localDate = java.time.LocalDate.parse(date);
        List<Booking> bookings = bookingRepository
                .findBySportIdAndBookingDateOrderByStartTime(sportId, localDate);

        Set<LocalTime> bookedTimes = new HashSet<>();
        for (Booking b : bookings) {
            if (b.getStatus() != Booking.BookingStatus.CANCELLED
                    && b.getStatus() != Booking.BookingStatus.REFUNDED) {
                bookedTimes.add(b.getStartTime());
            }
        }

        List<Map<String, Object>> slots = new ArrayList<>();
        for (int hour = 6; hour <= 21; hour++) {
            LocalTime time = LocalTime.of(hour, 0);
            Map<String, Object> slot = new HashMap<>();
            slot.put("time", time.toString());
            slot.put("available", !bookedTimes.contains(time));
            slots.add(slot);
        }
        return slots;
    }

    public void cancelBooking(Long bookingId, String email) {
        Booking booking = bookingRepository.findById(bookingId).orElseThrow();
        if (!booking.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized");
        }
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);
        emailService.sendCancellationConfirmation(booking);
    }

    private BookingDto.BookingResponse toResponse(Booking b) {
        BookingDto.BookingResponse r = new BookingDto.BookingResponse();
        r.setId(b.getId());
        r.setSportName(b.getSport().getName());
        r.setSportImage(b.getSport().getImageUrl());
        r.setBookingDate(b.getBookingDate());
        r.setStartTime(b.getStartTime());
        r.setEndTime(b.getEndTime());
        r.setAmount(b.getAmount());
        r.setStatus(b.getStatus().name());
        r.setRazorpayOrderId(b.getRazorpayOrderId());
        r.setRazorpayPaymentId(b.getRazorpayPaymentId());
        r.setCreatedAt(b.getCreatedAt().toString());
        return r;
    }
}
