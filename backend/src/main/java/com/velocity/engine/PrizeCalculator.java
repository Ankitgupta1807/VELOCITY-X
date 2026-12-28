package com.velocity.engine;

import java.math.*;

/** Authoritative money maths (BigDecimal). TEST MODE ONLY — no real payments. */
public final class PrizeCalculator {
    public static final BigDecimal ENTRY = new BigDecimal("3000.00");
    public record Finance(int participants, BigDecimal collection, BigDecimal winner, BigDecimal software) {}

    public static Finance calculate(int participants) {
        if (participants < 1) throw new IllegalArgumentException("participants must be >= 1");
        BigDecimal total = ENTRY.multiply(BigDecimal.valueOf(participants)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal winner = total.multiply(new BigDecimal("0.80")).setScale(2, RoundingMode.HALF_UP);
        return new Finance(participants, total, winner, total.subtract(winner)); // remainder to software => always sums exactly
    }
}
