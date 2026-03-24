package com.carrental.service;

import com.carrental.dto.PaymentDto;
import com.carrental.model.Booking;
import com.carrental.model.Payment;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Transactional
    public PaymentDto processPayment(PaymentDto dto) {
        Booking booking = bookingRepository.findById(dto.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Check if payment already exists for this booking
        if (paymentRepository.findByBookingBookingId(dto.getBookingId()).isPresent()) {
            throw new RuntimeException("Payment already exists for this booking");
        }

        Payment.PaymentStatus status = dto.getPaymentMethod().equals("CASH") ? 
            Payment.PaymentStatus.PENDING : Payment.PaymentStatus.COMPLETED;

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(booking.getTotalPrice())
                .paymentMethod(Payment.PaymentMethod.valueOf(dto.getPaymentMethod()))
                .paymentStatus(status)
                .build();

        payment = paymentRepository.save(payment);
        return toDto(payment);
    }

    @Transactional
    public PaymentDto completePayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        
        payment.setPaymentStatus(Payment.PaymentStatus.COMPLETED);
        payment = paymentRepository.save(payment);
        return toDto(payment);
    }

    public List<PaymentDto> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PaymentDto getPaymentByBookingId(Long bookingId) {
        Payment payment = paymentRepository.findByBookingBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Payment not found for booking: " + bookingId));
        return toDto(payment);
    }

    private PaymentDto toDto(Payment payment) {
        return PaymentDto.builder()
                .paymentId(payment.getPaymentId())
                .bookingId(payment.getBooking().getBookingId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod().name())
                .paymentStatus(payment.getPaymentStatus().name())
                .paymentDate(payment.getPaymentDate() != null ? payment.getPaymentDate().toString() : null)
                .build();
    }
}
