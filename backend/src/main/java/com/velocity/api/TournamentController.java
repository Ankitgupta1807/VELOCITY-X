package com.velocity.api;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

interface TournamentRepository extends JpaRepository<TournamentRecord, Long> { List<TournamentRecord> findAllByOrderByCreatedAtDesc(); }

/** Tournament history. Admin-only role checks are NOT implemented yet (add Spring Security). */
@RestController @RequestMapping("/api/tournaments")
public class TournamentController {
    private final TournamentRepository repo;
    public TournamentController(TournamentRepository repo) { this.repo = repo; }
    @GetMapping public List<TournamentRecord> all() { return repo.findAllByOrderByCreatedAtDesc(); }
    @PostMapping public TournamentRecord save(@RequestBody TournamentRecord r) { r.id = null; return repo.save(r); }
}
