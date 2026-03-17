package com.carrental.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "promo_codes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromoCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DiscountType discountType;

    @Column(nullable = false)
    private BigDecimal discountValue;

    private BigDecimal minBookingAmount;

    private BigDecimal maxDiscount;

    private LocalDate validFrom;

    private LocalDate validTo;

    @Column(nullable = false)
    private boolean active;

    private int usageLimit;

    private int usedCount;

    public enum DiscountType {
        PERCENTAGE, FLAT
    }
}
