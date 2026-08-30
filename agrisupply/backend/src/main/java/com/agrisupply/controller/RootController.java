package com.agrisupply.controller;

import com.agrisupply.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class RootController {

    @GetMapping("/")
    public ResponseEntity<ApiResponse<Map<String, String>>> getApiWelcome() {
        Map<String, String> status = new HashMap<>();
        status.put("service", "AgriSupply REST API Engine");
        status.put("status", "ONLINE");
        status.put("version", "1.0.0");
        status.put("documentation", "http://localhost:8081/api/categories");
        status.put("webStore", "http://localhost:3000/shop.html");

        return ResponseEntity.ok(ApiResponse.success("AgriSupply Backend API Service is active", status));
    }
}
