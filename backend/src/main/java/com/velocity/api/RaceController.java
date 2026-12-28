package com.velocity.api;

import com.velocity.engine.*;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class RaceController {
    public record RaceRequest(Long seed, List<String> names) {}
    public record RaceResponse(long seed, List<RaceEngine.RunnerResult> runners, int winnerLane, double margin, PrizeCalculator.Finance finance, String mode, String notice) {}

    @PostMapping("/races/simulate")
    public ResponseEntity<?> simulate(@RequestBody RaceRequest req) throws Exception {
        long seed = req.seed() != null ? req.seed() : System.nanoTime();
        try {
            var r = RaceEngine.run(seed, req.names());
            return ResponseEntity.ok(new RaceResponse(r.seed(), r.runners(), r.winnerLane(), r.margin(), PrizeCalculator.calculate(r.runners().size()),
                "TEST", "Simulated prototype. No real-money payments or payouts."));
        } catch (IllegalArgumentException e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }
    @GetMapping("/finance/{n}") public PrizeCalculator.Finance finance(@PathVariable int n) { return PrizeCalculator.calculate(n); }
}
