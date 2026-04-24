package com.arenarush.service;

import com.arenarush.entity.Booking;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendBookingConfirmation(Booking booking) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(booking.getUser().getEmail());
            msg.setSubject("ArenaRush - Booking Confirmed! 🏆");
            msg.setText(
                "Hi " + booking.getUser().getName() + ",\n\n" +
                "Your booking is confirmed!\n\n" +
                "Sport: " + booking.getSport().getName() + "\n" +
                "Date: " + booking.getBookingDate() + "\n" +
                "Time: " + booking.getStartTime() + " - " + booking.getEndTime() + "\n" +
                "Amount Paid: ₹" + booking.getAmount() + "\n" +
                "Booking ID: #" + booking.getId() + "\n\n" +
                "See you on the field!\n" +
                "Team ArenaRush"
            );
            mailSender.send(msg);
        } catch (Exception e) {
            System.err.println("Email failed: " + e.getMessage());
        }
    }

    public void sendCancellationConfirmation(Booking booking) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(booking.getUser().getEmail());
            msg.setSubject("ArenaRush - Booking Cancelled");
            msg.setText(
                "Hi " + booking.getUser().getName() + ",\n\n" +
                "Your booking #" + booking.getId() + " has been cancelled.\n" +
                "Refund of ₹" + booking.getAmount() + " will be processed in 5-7 business days.\n\n" +
                "Team ArenaRush"
            );
            mailSender.send(msg);
        } catch (Exception e) {
            System.err.println("Email failed: " + e.getMessage());
        }
    }
}
