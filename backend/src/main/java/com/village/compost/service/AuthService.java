package com.village.compost.service;

import com.village.compost.dto.request.LoginRequest;
import com.village.compost.dto.request.RegisterRequest;
import com.village.compost.dto.response.AuthResponse;
import com.village.compost.dto.response.UserResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserResponse getCurrentUser(String email);
}
