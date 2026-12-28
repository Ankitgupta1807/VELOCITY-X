package com.velocity.api;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

/** Reading tournament history / admin data requires ROLE_ADMIN (HTTP Basic). Racing and saving results stay open (simulated prototype). */
@Configuration @EnableWebSecurity
public class SecurityConfig {
    @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
        http.csrf(c -> c.disable())
            .authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.GET, "/api/tournaments/**", "/api/admin/**").hasRole("ADMIN").anyRequest().permitAll())
            .httpBasic(Customizer.withDefaults());
        return http.build();
    }
    @Bean UserDetailsService users(@Value("${velocity.admin.password}") String pw) {
        return new InMemoryUserDetailsManager(User.withUsername("admin").password("{noop}" + pw).roles("ADMIN").build());
    }
}
