package com.agrisupply.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AdminDashboardDTO {

    private Long totalUsers = 0L;
    private Long totalFarmers = 0L;
    private Long totalSellers = 0L;
    private Long totalDeliveryAgents = 0L;
    private Long totalProducts = 0L;
    private Long totalOrders = 0L;
    private BigDecimal totalPlatformRevenue = BigDecimal.ZERO;

    private Long pendingOrdersCount = 0L;
    private Long shippedOrdersCount = 0L;
    private Long deliveredOrdersCount = 0L;
    private Long cancelledOrdersCount = 0L;

    private List<OrderDTO> recentOrders = new ArrayList<>();

    public AdminDashboardDTO() {
    }

    public AdminDashboardDTO(Long totalUsers, Long totalFarmers, Long totalSellers, Long totalDeliveryAgents, Long totalProducts, Long totalOrders, BigDecimal totalPlatformRevenue, Long pendingOrdersCount, Long shippedOrdersCount, Long deliveredOrdersCount, Long cancelledOrdersCount, List<OrderDTO> recentOrders) {
        this.totalUsers = totalUsers != null ? totalUsers : 0L;
        this.totalFarmers = totalFarmers != null ? totalFarmers : 0L;
        this.totalSellers = totalSellers != null ? totalSellers : 0L;
        this.totalDeliveryAgents = totalDeliveryAgents != null ? totalDeliveryAgents : 0L;
        this.totalProducts = totalProducts != null ? totalProducts : 0L;
        this.totalOrders = totalOrders != null ? totalOrders : 0L;
        this.totalPlatformRevenue = totalPlatformRevenue != null ? totalPlatformRevenue : BigDecimal.ZERO;
        this.pendingOrdersCount = pendingOrdersCount != null ? pendingOrdersCount : 0L;
        this.shippedOrdersCount = shippedOrdersCount != null ? shippedOrdersCount : 0L;
        this.deliveredOrdersCount = deliveredOrdersCount != null ? deliveredOrdersCount : 0L;
        this.cancelledOrdersCount = cancelledOrdersCount != null ? cancelledOrdersCount : 0L;
        this.recentOrders = recentOrders != null ? recentOrders : new ArrayList<>();
    }

    public Long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(Long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public Long getTotalFarmers() {
        return totalFarmers;
    }

    public void setTotalFarmers(Long totalFarmers) {
        this.totalFarmers = totalFarmers;
    }

    public Long getTotalSellers() {
        return totalSellers;
    }

    public void setTotalSellers(Long totalSellers) {
        this.totalSellers = totalSellers;
    }

    public Long getTotalDeliveryAgents() {
        return totalDeliveryAgents;
    }

    public void setTotalDeliveryAgents(Long totalDeliveryAgents) {
        this.totalDeliveryAgents = totalDeliveryAgents;
    }

    public Long getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(Long totalProducts) {
        this.totalProducts = totalProducts;
    }

    public Long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(Long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public BigDecimal getTotalPlatformRevenue() {
        return totalPlatformRevenue;
    }

    public void setTotalPlatformRevenue(BigDecimal totalPlatformRevenue) {
        this.totalPlatformRevenue = totalPlatformRevenue;
    }

    public Long getPendingOrdersCount() {
        return pendingOrdersCount;
    }

    public void setPendingOrdersCount(Long pendingOrdersCount) {
        this.pendingOrdersCount = pendingOrdersCount;
    }

    public Long getShippedOrdersCount() {
        return shippedOrdersCount;
    }

    public void setShippedOrdersCount(Long shippedOrdersCount) {
        this.shippedOrdersCount = shippedOrdersCount;
    }

    public Long getDeliveredOrdersCount() {
        return deliveredOrdersCount;
    }

    public void setDeliveredOrdersCount(Long deliveredOrdersCount) {
        this.deliveredOrdersCount = deliveredOrdersCount;
    }

    public Long getCancelledOrdersCount() {
        return cancelledOrdersCount;
    }

    public void setCancelledOrdersCount(Long cancelledOrdersCount) {
        this.cancelledOrdersCount = cancelledOrdersCount;
    }

    public List<OrderDTO> getRecentOrders() {
        return recentOrders;
    }

    public void setRecentOrders(List<OrderDTO> recentOrders) {
        this.recentOrders = recentOrders;
    }
}
