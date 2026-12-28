package com.velocity.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RaceController.class) @Import(SecurityConfig.class)
class RaceControllerTest {
    @Autowired MockMvc mvc;
    @Test void invalidPlayerCountIs400() throws Exception { mvc.perform(post("/api/races/simulate").contentType(MediaType.APPLICATION_JSON).content("{\"seed\":1,\"names\":[\"Solo\"]}")).andExpect(status().isBadRequest()); }
    @Test void validRaceReturnsWinnerAndTestModeFinance() throws Exception { mvc.perform(post("/api/races/simulate").contentType(MediaType.APPLICATION_JSON).content("{\"seed\":7,\"names\":[\"A\",\"B\",\"C\"]}")).andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("TEST")).andExpect(jsonPath("$.finance.collection").value(9000.0)); }
    @Test void historyRequiresAdmin() throws Exception { mvc.perform(get("/api/tournaments")).andExpect(status().isUnauthorized()); }
}
