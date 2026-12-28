package com.velocity.api;

import static org.junit.jupiter.api.Assertions.*;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class TournamentRepositoryTest {
    @Autowired TournamentRepository repo;
    private TournamentRecord rec(String winner) { var r = new TournamentRecord(); r.arena = "Beach Arena"; r.participants = 4; r.winner = winner; r.total = new BigDecimal("12000.00"); r.winnerAmount = new BigDecimal("9600.00"); r.software = new BigDecimal("2400.00"); return r; }
    @Test void savesAndReturnsNewestFirst() throws Exception {
        repo.save(rec("A")); Thread.sleep(5); repo.save(rec("B"));
        var all = repo.findAllByOrderByCreatedAtDesc();
        assertEquals(2, all.size()); assertEquals("B", all.get(0).winner);
        assertEquals(0, all.get(0).total.compareTo(all.get(0).winnerAmount.add(all.get(0).software)));
    }
    @Test void rejectsMissingWinner() { var r = rec(null); assertThrows(Exception.class, () -> repo.saveAndFlush(r)); }
}
