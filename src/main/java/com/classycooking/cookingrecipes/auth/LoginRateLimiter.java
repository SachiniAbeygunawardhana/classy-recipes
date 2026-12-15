package com.classycooking.cookingrecipes.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Allows at most 5 login attempts per minute per client IP. */
@Component
public class LoginRateLimiter extends OncePerRequestFilter {

    static final int MAX_ATTEMPTS = 5;
    static final long WINDOW_MS = 60_000;

    private final Map<String, Deque<Long>> attempts = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !("POST".equals(request.getMethod()) && "/api/auth/login".equals(request.getRequestURI()));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long now = System.currentTimeMillis();
        Deque<Long> times = attempts.computeIfAbsent(request.getRemoteAddr(), k -> new ArrayDeque<>());
        boolean allowed;
        synchronized (times) {
            while (!times.isEmpty() && now - times.peekFirst() > WINDOW_MS) {
                times.pollFirst();
            }
            allowed = times.size() < MAX_ATTEMPTS;
            if (allowed) {
                times.addLast(now);
            }
        }
        if (attempts.size() > 10_000) {
            attempts.clear(); // crude memory guard
        }
        if (!allowed) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.getWriter().write("{\"detail\":\"Too many login attempts. Try again in a minute.\"}");
            return;
        }
        chain.doFilter(request, response);
    }
}
