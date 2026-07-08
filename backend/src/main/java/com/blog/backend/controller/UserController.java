package com.blog.backend.controller;

import com.blog.backend.dto.JwtResponse;
import com.blog.backend.dto.LoginRequest;
import com.blog.backend.dto.UserRequest;
import com.blog.backend.dto.UserResponse;
import com.blog.backend.security.JwtUtils;
import com.blog.backend.security.UserDetailsImpl;
import com.blog.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @PostMapping("/register")
    public UserResponse registerUser(@Valid @RequestBody UserRequest request) {
        return userService.createUser(request);
    }

    @PostMapping("/login")
    public JwtResponse authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();    
        String role = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .findFirst().orElse("ROLE_USER");

        UserResponse profile = userService.getUserProfile(userDetails.getUsername());

        return new JwtResponse(jwt, 
                               userDetails.getId(), 
                               userDetails.getUsername(), 
                               userDetails.getEmail(), 
                               role,
                               profile.getFullName(),
                               profile.getBio(),
                               profile.getAvatar(),
                               profile.getCoverPhoto());
    }

    @PutMapping("/profile")
    public UserResponse updateProfile(@RequestBody com.blog.backend.dto.ProfileRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userService.updateProfile(request, username);
    }

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }
}