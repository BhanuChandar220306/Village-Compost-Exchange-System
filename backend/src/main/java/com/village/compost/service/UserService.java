package com.village.compost.service;

import com.village.compost.dto.response.UserResponse;
import com.village.compost.enums.UserRole;

import java.util.List;

public interface UserService {
    UserResponse getUserById(Long id);
    UserResponse getUserByEmail(String email);
    List<UserResponse> getUsersByRole(UserRole role);
}
