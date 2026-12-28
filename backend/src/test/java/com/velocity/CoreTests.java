package com.velocity;

import com.velocity.engine.*;
import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.*;

/** Dependency-free test runner: java com.velocity.CoreTests (JUnit port is trivial). */
public class CoreTests {
    static int fails = 0;
    static void check(String n, boolean ok) { System.out.println((ok ? "PASS " : "FAIL ") + n); if (!ok) fails++; }
    static List<String> names(int n) { List<String> l = new ArrayList<>(); for (int i = 1; i <= n; i++) l.add("A" + i); return l; }

    public static void main(String[] a) throws Exception {
        var f = PrizeCalculator.calculate(10);
        check("prize 10 players = 30000/24000/6000", f.collection().compareTo(new BigDecimal("30000")) == 0 && f.winner().compareTo(new BigDecimal("24000")) == 0 && f.software().compareTo(new BigDecimal("6000")) == 0);
        boolean bad = false; try { PrizeCalculator.calculate(0); } catch (IllegalArgumentException e) { bad = true; }
        check("invalid prize count rejected", bad);
        bad = false; try { RaceEngine.run(1, names(1)); } catch (IllegalArgumentException e) { bad = true; }
        check("1 participant rejected", bad);
        bad = false; try { RaceEngine.run(1, names(9)); } catch (IllegalArgumentException e) { bad = true; }
        check("9 participants rejected", bad);
        var r1 = RaceEngine.run(42, names(8)); var r2 = RaceEngine.run(42, names(8));
        boolean same = true; for (int i = 0; i < 8; i++) same &= r1.runners().get(i).finishTime() == r2.runners().get(i).finishTime() && r1.runners().get(i).lane() == r2.runners().get(i).lane();
        check("same seed => identical result (reproducible)", same);
        boolean sorted = true, ranks = true; for (int i = 0; i < 8; i++) { ranks &= r1.runners().get(i).rank() == i + 1; if (i > 0) sorted &= r1.runners().get(i).finishTime() >= r1.runners().get(i - 1).finishTime(); }
        check("finish-time ordering + unique ranks", sorted && ranks);
        check("single winner = earliest finish", r1.winnerLane() == r1.runners().get(0).lane() && r1.runners().stream().filter(x -> x.rank() == 1).count() == 1);
        check("all runners finish 200 m", r1.runners().stream().allMatch(x -> x.frames()[x.frames().length - 1] == RaceEngine.DISTANCE));
        ExecutorService ex = Executors.newFixedThreadPool(10); List<Future<RaceEngine.RaceResult>> fs = new ArrayList<>();
        for (int i = 0; i < 20; i++) { final long s = i; fs.add(ex.submit(() -> RaceEngine.run(s, names(8)))); }
        boolean okc = true; for (int i = 0; i < 20; i++) okc &= fs.get(i).get().runners().get(0).finishTime() == RaceEngine.run(i, names(8)).runners().get(0).finishTime();
        ex.shutdown(); check("20 simultaneous tournaments match sequential runs", okc);
        System.out.println(fails == 0 ? "ALL PASSED" : fails + " FAILED"); System.exit(fails);
    }
}
