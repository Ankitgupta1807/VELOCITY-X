package com.velocity.api;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity @Table(name = "tournament_records", indexes = @Index(columnList = "createdAt"))
public class TournamentRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false) public String arena;
    public int participants;
    @Column(nullable = false) public String winner;
    public double time, margin;
    public long seed;
    @Column(precision = 12, scale = 2) public BigDecimal total, winnerAmount, software;
    public Instant createdAt = Instant.now();
}
