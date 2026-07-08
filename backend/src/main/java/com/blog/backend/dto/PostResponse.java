package com.blog.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PostResponse {
    private Long id;
    private String title;
    private String content;
    private String summary;
    private String authorName;
    private String authorUsername;
    private String authorAvatar;
    private LocalDateTime createdAt;
}