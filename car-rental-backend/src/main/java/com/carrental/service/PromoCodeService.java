package com.carrental.service;

import com.carrental.dto.PromoCodeDto;
import com.carrental.model.PromoCode;
import com.carrental.repository.PromoCodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PromoCodeService {

    @Autowired
    private PromoCodeRepository promoCodeRepository;

    public List<PromoCodeDto> getAllPromoCodes() {
        return promoCodeRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PromoCodeDto createPromoCode(PromoCodeDto dto) {
        if (promoCodeRepository.existsByCode(dto.getCode().toUpperCase())) {
            throw new RuntimeException("Promo code already exists");
        }

        PromoCode promoCode = PromoCode.builder()
                .code(dto.getCode().toUpperCase())
                .description(dto.getDescription())
                .discountType(PromoCode.DiscountType.valueOf(dto.getDiscountType()))
                .discountValue(dto.getDiscountValue())
                .minBookingAmount(dto.getMinBookingAmount())
                .maxDiscount(dto.getMaxDiscount())
                .validFrom(dto.getValidFrom() != null && !dto.getValidFrom().isEmpty() ? LocalDate.parse(dto.getValidFrom()) : LocalDate.now())
                .validTo(dto.getValidTo() != null && !dto.getValidTo().isEmpty() ? LocalDate.parse(dto.getValidTo()) : LocalDate.now().plusMonths(1))
                .active(dto.isActive())
                .usageLimit(dto.getUsageLimit())
                .usedCount(0)
                .build();

        promoCode = promoCodeRepository.save(promoCode);
        return toDto(promoCode);
    }

    public PromoCodeDto updatePromoCode(Long id, PromoCodeDto dto) {
        PromoCode promoCode = promoCodeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promo code not found"));

        promoCode.setDescription(dto.getDescription());
        promoCode.setDiscountType(PromoCode.DiscountType.valueOf(dto.getDiscountType()));
        promoCode.setDiscountValue(dto.getDiscountValue());
        promoCode.setMinBookingAmount(dto.getMinBookingAmount());
        promoCode.setMaxDiscount(dto.getMaxDiscount());
        if (dto.getValidFrom() != null && !dto.getValidFrom().isEmpty()) promoCode.setValidFrom(LocalDate.parse(dto.getValidFrom()));
        if (dto.getValidTo() != null && !dto.getValidTo().isEmpty()) promoCode.setValidTo(LocalDate.parse(dto.getValidTo()));
        promoCode.setActive(dto.isActive());
        promoCode.setUsageLimit(dto.getUsageLimit());

        promoCode = promoCodeRepository.save(promoCode);
        return toDto(promoCode);
    }

    public void deletePromoCode(Long id) {
        promoCodeRepository.deleteById(id);
    }

    public BigDecimal validateAndCalculateDiscount(String code, BigDecimal bookingAmount) {
        PromoCode promo = promoCodeRepository.findByCode(code.toUpperCase())
                .orElseThrow(() -> new RuntimeException("Invalid promo code"));

        if (!promo.isActive()) {
            throw new RuntimeException("This promo code is no longer active");
        }

        LocalDate today = LocalDate.now();
        if (promo.getValidFrom() != null && today.isBefore(promo.getValidFrom())) {
            throw new RuntimeException("This promo code is not yet valid");
        }
        if (promo.getValidTo() != null && today.isAfter(promo.getValidTo())) {
            throw new RuntimeException("This promo code has expired");
        }

        if (promo.getUsageLimit() > 0 && promo.getUsedCount() >= promo.getUsageLimit()) {
            throw new RuntimeException("This promo code has reached its usage limit");
        }

        if (promo.getMinBookingAmount() != null && bookingAmount.compareTo(promo.getMinBookingAmount()) < 0) {
            throw new RuntimeException("Minimum booking amount of ₹" + promo.getMinBookingAmount() + " required");
        }

        BigDecimal discount;
        if (promo.getDiscountType() == PromoCode.DiscountType.PERCENTAGE) {
            discount = bookingAmount.multiply(promo.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (promo.getMaxDiscount() != null && discount.compareTo(promo.getMaxDiscount()) > 0) {
                discount = promo.getMaxDiscount();
            }
        } else {
            discount = promo.getDiscountValue();
        }

        return discount.setScale(2, RoundingMode.HALF_UP);
    }

    public void incrementUsage(String code) {
        promoCodeRepository.findByCode(code.toUpperCase()).ifPresent(promo -> {
            promo.setUsedCount(promo.getUsedCount() + 1);
            promoCodeRepository.save(promo);
        });
    }

    private PromoCodeDto toDto(PromoCode promoCode) {
        return PromoCodeDto.builder()
                .id(promoCode.getId())
                .code(promoCode.getCode())
                .description(promoCode.getDescription())
                .discountType(promoCode.getDiscountType().name())
                .discountValue(promoCode.getDiscountValue())
                .minBookingAmount(promoCode.getMinBookingAmount())
                .maxDiscount(promoCode.getMaxDiscount())
                .validFrom(promoCode.getValidFrom() != null ? promoCode.getValidFrom().toString() : null)
                .validTo(promoCode.getValidTo() != null ? promoCode.getValidTo().toString() : null)
                .active(promoCode.isActive())
                .usageLimit(promoCode.getUsageLimit())
                .usedCount(promoCode.getUsedCount())
                .build();
    }
}
