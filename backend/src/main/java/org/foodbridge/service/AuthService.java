package org.foodbridge.service;

import org.foodbridge.entity.User;

public interface AuthService {
    User registerUser(String name, String email, String password, String phone, String roleName);
}
