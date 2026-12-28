package com.velocity.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velocity.engine.RaceEngine;
import com.velocity.engine.PrizeCalculator;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.context.annotation.*;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

/** ws://host/ws/race — send {"seed":1,"names":[...]}; receives 10 Hz {"t":..,"d":[..]} frames from the authoritative result. */
@Configuration @EnableWebSocket
public class RaceSocket extends TextWebSocketHandler implements WebSocketConfigurer {
    private final ObjectMapper om = new ObjectMapper();
    private final ScheduledExecutorService ticker = Executors.newScheduledThreadPool(2);
    @Override public void registerWebSocketHandlers(WebSocketHandlerRegistry r) { r.addHandler(this, "/ws/race").setAllowedOrigins("*"); }
    @Override protected void handleTextMessage(WebSocketSession s, TextMessage m) throws Exception {
        var req = om.readTree(m.getPayload()); List<String> names = new ArrayList<>(); req.get("names").forEach(n -> names.add(n.asText()));
        var res = RaceEngine.run(req.path("seed").asLong(System.nanoTime()), names);
        s.sendMessage(new TextMessage(om.writeValueAsString(Map.of("result", res, "finance", PrizeCalculator.calculate(res.runners().size()))))); // full authoritative result first, then 10 Hz clock ticks
        int frames = res.runners().get(0).frames().length; int[] k = {0};
        for (var r : res.runners()) frames = Math.min(frames, r.frames().length);
        final int total = frames;
        ScheduledFuture<?>[] h = new ScheduledFuture<?>[1];
        h[0] = ticker.scheduleAtFixedRate(() -> { try {
            double[] d = res.runners().stream().sorted(Comparator.comparingInt(RaceEngine.RunnerResult::lane)).mapToDouble(r -> r.frames()[k[0]]).toArray();
            synchronized (s) { s.sendMessage(new TextMessage(om.writeValueAsString(Map.of("t", k[0] * RaceEngine.DT, "d", d)))); }
            if (++k[0] >= total) { s.sendMessage(new TextMessage(om.writeValueAsString(Map.of("final", res)))); h[0].cancel(false); }
        } catch (Exception e) { h[0].cancel(false); } }, 0, 100, TimeUnit.MILLISECONDS);
    }
}
