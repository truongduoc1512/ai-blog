package com.blog.backend.dto;

import lombok.Data;

@Data
public class ProfileRequest {
    private String fullName;
    private String bio;
    private String avatar;
    private String coverPhoto;
}
