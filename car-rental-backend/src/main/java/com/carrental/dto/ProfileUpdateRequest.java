package com.carrental.dto;

import lombok.Data;

@Data
public class ProfileUpdateRequest {
    private String name;
    private String phone;
    private String dob;
    private String profilePic;
    private String dlFront;
    private String dlBack;
}
