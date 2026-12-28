package com.velocity.engine;

import java.math.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** Server-authoritative 200 m simulation. Outcome depends only on (seed, names) — never on thread scheduling. */
public final class RaceEngine {
    public static final double DISTANCE = 200.0, DT = 0.1;
    public static final int MIN_PLAYERS = 2, MAX_PLAYERS = 8;

    public record RunnerParams(int lane, String name, double vmax, double tau, double reaction) {}
    public record RunnerResult(int lane, String name, double reaction, double finishTime, int rank, double[] frames) {}
    public record RaceResult(long seed, List<RunnerResult> runners, int winnerLane, double margin) {}

    public static List<RunnerParams> generate(long seed, List<String> names) {
        if (names == null || names.size() < MIN_PLAYERS || names.size() > MAX_PLAYERS)
            throw new IllegalArgumentException("Participants must be " + MIN_PLAYERS + "-" + MAX_PLAYERS);
        SplittableRandom r = new SplittableRandom(seed);
        List<RunnerParams> out = new ArrayList<>();
        for (int i = 0; i < names.size(); i++)
            out.add(new RunnerParams(i + 1, names.get(i), 10.8 + r.nextDouble() * 1.0, 1.2 + r.nextDouble() * 0.6, 0.12 + r.nextDouble() * 0.10));
        return out;
    }

    /** Distance covered at race clock t: exponential acceleration to vmax after the reaction delay. */
    static double dist(RunnerParams p, double t) {
        double s = t - p.reaction();
        return s <= 0 ? 0 : Math.min(DISTANCE, p.vmax() * (s - p.tau() * (1 - Math.exp(-s / p.tau()))));
    }
    static double finishTime(RunnerParams p) {
        double lo = p.reaction(), hi = 60;
        for (int i = 0; i < 80; i++) { double m = (lo + hi) / 2; if (dist(p, m) >= DISTANCE) hi = m; else lo = m; }
        return Math.round(hi * 1000.0) / 1000.0; // official time: millisecond resolution
    }

    public static RaceResult run(long seed, List<String> names) throws Exception {
        List<RunnerParams> ps = generate(seed, names);
        int n = ps.size();
        ConcurrentHashMap<Integer, RunnerResult> state = new ConcurrentHashMap<>();
        AtomicBoolean started = new AtomicBoolean(false), finalized = new AtomicBoolean(false);
        CyclicBarrier gun = new CyclicBarrier(n, () -> started.set(true)); // synchronized start
        ExecutorService pool = Executors.newFixedThreadPool(n);
        try {
            List<Callable<RunnerResult>> tasks = new ArrayList<>();
            for (RunnerParams p : ps) tasks.add(() -> {
                gun.await();
                double ft = finishTime(p);
                int steps = (int) Math.ceil((ft + 1.0) / DT) + 1;
                double[] f = new double[steps];
                for (int k = 0; k < steps; k++) f[k] = Math.round(dist(p, k * DT) * 100.0) / 100.0;
                RunnerResult r = new RunnerResult(p.lane(), p.name(), p.reaction(), ft, 0, f);
                state.put(p.lane(), r);
                return r;
            });
            for (Future<RunnerResult> f : pool.invokeAll(tasks)) f.get();
        } finally { pool.shutdown(); }
        if (!finalized.compareAndSet(false, true)) throw new IllegalStateException("already finalized");
        List<RunnerResult> sorted = new ArrayList<>(state.values());
        sorted.sort(Comparator.comparingDouble(RunnerResult::finishTime).thenComparingInt(RunnerResult::lane)); // deterministic tie-break
        List<RunnerResult> ranked = new ArrayList<>();
        for (int i = 0; i < sorted.size(); i++) { RunnerResult r = sorted.get(i); ranked.add(new RunnerResult(r.lane(), r.name(), r.reaction(), r.finishTime(), i + 1, r.frames())); }
        double margin = Math.round((ranked.get(1).finishTime() - ranked.get(0).finishTime()) * 1000.0) / 1000.0;
        return new RaceResult(seed, ranked, ranked.get(0).lane(), margin);
    }
}
