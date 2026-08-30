package com.agrisupply.service;

import com.agrisupply.dto.ProductDTO;
import com.agrisupply.dto.SellerDashboardDTO;

import java.util.List;

public interface SellerDashboardService {
    SellerDashboardDTO getSellerDashboard(Long sellerId);

    List<ProductDTO> getLowStockAlerts(Long sellerId, int threshold);
}
