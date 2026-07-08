package com.blog.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private String bio;
    private String avatar;
    private String coverPhoto;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
