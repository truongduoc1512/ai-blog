package com.blog.backend.dto;

import lombok.Data;

@Data
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String username;
    private String email;
    private String role;
    private String fullName;
    private String bio;
    private String avatar;
    private String coverPhoto;

    public JwtResponse(String token, Long id, String username, String email, String role, String fullName, String bio, String avatar, String coverPhoto) {
        this.token = token;
        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.fullName = fullName;
        this.bio = bio;
        this.avatar = avatar;
        this.coverPhoto = coverPhoto;
    }
}
