package com.agrisupply.controller;

import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.ProductDTO;
import com.agrisupply.dto.SellerDashboardDTO;
import com.agrisupply.service.SellerDashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seller")
@CrossOrigin(origins = "*")
public class SellerDashboardController {

    private final SellerDashboardService sellerDashboardService;

    public SellerDashboardController(SellerDashboardService sellerDashboardService) {
        this.sellerDashboardService = sellerDashboardService;
    }

    @GetMapping("/dashboard/{sellerId}")
    public ResponseEntity<ApiResponse<SellerDashboardDTO>> getSellerDashboard(@PathVariable Long sellerId) {
        SellerDashboardDTO dashboard = sellerDashboardService.getSellerDashboard(sellerId);
        return ResponseEntity.ok(ApiResponse.success("Seller dashboard retrieved successfully", dashboard));
    }

    @GetMapping("/low-stock/{sellerId}")
    public ResponseEntity<ApiResponse<List<ProductDTO>>> getLowStockAlerts(
            @PathVariable Long sellerId,
            @RequestParam(defaultValue = "10") int threshold) {

        List<ProductDTO> lowStockProducts = sellerDashboardService.getLowStockAlerts(sellerId, threshold);
        return ResponseEntity.ok(ApiResponse.success("Low stock alerts retrieved successfully", lowStockProducts));
    }
}
