package com.agrisupply.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class SellerDashboardDTO {

    private Long sellerId;
    private String sellerName;
    private Integer totalProducts = 0;
    private Integer totalOrdersFulfilled = 0;
    private BigDecimal totalEarnings = BigDecimal.ZERO;
    private Integer lowStockCount = 0;
    private List<ProductDTO> products = new ArrayList<>();
    private List<OrderItemDTO> recentFulfillments = new ArrayList<>();

    public SellerDashboardDTO() {
    }

    public SellerDashboardDTO(Long sellerId, String sellerName, Integer totalProducts, Integer totalOrdersFulfilled, BigDecimal totalEarnings, Integer lowStockCount, List<ProductDTO> products, List<OrderItemDTO> recentFulfillments) {
        this.sellerId = sellerId;
        this.sellerName = sellerName;
        this.totalProducts = totalProducts != null ? totalProducts : 0;
        this.totalOrdersFulfilled = totalOrdersFulfilled != null ? totalOrdersFulfilled : 0;
        this.totalEarnings = totalEarnings != null ? totalEarnings : BigDecimal.ZERO;
        this.lowStockCount = lowStockCount != null ? lowStockCount : 0;
        this.products = products != null ? products : new ArrayList<>();
        this.recentFulfillments = recentFulfillments != null ? recentFulfillments : new ArrayList<>();
    }

    public Long getSellerId() {
        return sellerId;
    }

    public void setSellerId(Long sellerId) {
        this.sellerId = sellerId;
    }

    public String getSellerName() {
        return sellerName;
    }

    public void setSellerName(String sellerName) {
        this.sellerName = sellerName;
    }

    public Integer getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(Integer totalProducts) {
        this.totalProducts = totalProducts;
    }

    public Integer getTotalOrdersFulfilled() {
        return totalOrdersFulfilled;
    }

    public void setTotalOrdersFulfilled(Integer totalOrdersFulfilled) {
        this.totalOrdersFulfilled = totalOrdersFulfilled;
    }

    public BigDecimal getTotalEarnings() {
        return totalEarnings;
    }

    public void setTotalEarnings(BigDecimal totalEarnings) {
        this.totalEarnings = totalEarnings;
    }

    public Integer getLowStockCount() {
        return lowStockCount;
    }

    public void setLowStockCount(Integer lowStockCount) {
        this.lowStockCount = lowStockCount;
    }

    public List<ProductDTO> getProducts() {
        return products;
    }

    public void setProducts(List<ProductDTO> products) {
        this.products = products;
    }

    public List<OrderItemDTO> getRecentFulfillments() {
        return recentFulfillments;
    }

    public void setRecentFulfillments(List<OrderItemDTO> recentFulfillments) {
        this.recentFulfillments = recentFulfillments;
    }
}
