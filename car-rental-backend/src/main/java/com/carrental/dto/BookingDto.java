package com.carrental.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingDto {
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private Long vehicleId;
    private String vehicleBrand;
    private String vehicleModel;
    private LocalDate pickupDate;
    private LocalDate dropDate;
    private BigDecimal totalPrice;
    private String bookingStatus;
    private boolean insurance;
    private boolean gps;
    private boolean childSeat;
    private BigDecimal additionalCharges;
    private String promoCode;
    private BigDecimal discountAmount;
    private String createdAt;
    
    // Payment details
    private String paymentStatus;
    private String paymentMethod;
    private Long paymentId;
}
