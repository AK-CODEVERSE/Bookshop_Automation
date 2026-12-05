package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.AuthDtos;
import com.alexandria.bookshop.security.BookshopUserDetails;
import com.alexandria.bookshop.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.AuthResponse> login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthDtos.AuthResponse> signup(@Valid @RequestBody AuthDtos.SignupRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(req));
    }

    @PostMapping("/demo-login")
    public ResponseEntity<AuthDtos.AuthResponse> demoLogin(@Valid @RequestBody AuthDtos.DemoLoginRequest req) {
        return ResponseEntity.ok(authService.demoLogin(req.getRole()));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthDtos.UserProfileDto> me(@AuthenticationPrincipal BookshopUserDetails principal) {
        return ResponseEntity.ok(authService.getCurrentProfile(principal));
    }

    @GetMapping("/accounts")
    public ResponseEntity<List<AuthDtos.UserProfileDto>> listDirectory() {
        return ResponseEntity.ok(authService.getAllUsersDirectory());
    }
}
