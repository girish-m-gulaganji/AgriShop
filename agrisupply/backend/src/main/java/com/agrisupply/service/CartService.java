package com.agrisupply.service;

import com.agrisupply.dto.AddToCartRequest;
import com.agrisupply.dto.CartDTO;
import com.agrisupply.dto.UpdateCartItemRequest;

public interface CartService {
    CartDTO getCartByUserId(Long userId);

    CartDTO addToCart(Long userId, AddToCartRequest request);

    CartDTO updateCartItemQuantity(Long userId, Long cartItemId, UpdateCartItemRequest request);

    CartDTO removeCartItem(Long userId, Long cartItemId);

    void clearCart(Long userId);
}
