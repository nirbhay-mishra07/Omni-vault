package com.omnivault.dto;

import java.util.Map;

/**
 * Auth response sent to frontend after login/signup.
 * Matches the expected shape: { user: {...}, token: "..." }
 */
public class AuthResponse {
    private Map<String, Object> user;
    private String token;

    public AuthResponse() {}
    public AuthResponse(Map<String, Object> user, String token) {
        this.user = user;
        this.token = token;
    }

    public Map<String, Object> getUser() { return user; }
    public void setUser(Map<String, Object> user) { this.user = user; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
