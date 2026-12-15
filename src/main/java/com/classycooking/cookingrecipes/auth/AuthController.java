package com.classycooking.cookingrecipes.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.RememberMeServices;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record Me(boolean owner, String username) {
    }

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final RememberMeServices rememberMeServices;

    public AuthController(AuthenticationManager authenticationManager, SecurityContextRepository contextRepository,
                          RememberMeServices rememberMeServices) {
        this.authenticationManager = authenticationManager;
        this.contextRepository = contextRepository;
        this.rememberMeServices = rememberMeServices;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest body, HttpServletRequest request,
                                   HttpServletResponse response) {
        Authentication auth;
        try {
            auth = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(body.username(), body.password()));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("detail", "Wrong username or password."));
        }
        if (request.getSession(false) != null) {
            new ChangeSessionIdAuthenticationStrategy().onAuthentication(auth, request, response); // prevent session fixation
        }
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        rememberMeServices.loginSuccess(request, response, auth);
        return ResponseEntity.ok(new Me(true, auth.getName()));
    }

    @GetMapping("/me")
    public Me me(Authentication auth) {
        boolean owner = auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken);
        return new Me(owner, owner ? auth.getName() : null);
    }
}
