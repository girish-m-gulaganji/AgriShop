package com.agrisupply.service.impl;

import com.agrisupply.dto.AddToCartRequest;
import com.agrisupply.dto.CartDTO;
import com.agrisupply.dto.CartItemDTO;
import com.agrisupply.dto.UpdateCartItemRequest;
import com.agrisupply.entity.Cart;
import com.agrisupply.entity.CartItem;
import com.agrisupply.entity.Product;
import com.agrisupply.entity.User;
import com.agrisupply.exception.BadRequestException;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.CartItemRepository;
import com.agrisupply.repository.CartRepository;
import com.agrisupply.repository.ProductRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.CartService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartServiceImpl(CartRepository cartRepository,
                           CartItemRepository cartItemRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    newCart.setTotalAmount(BigDecimal.ZERO);
                    return cartRepository.save(newCart);
                });
    }

    @Override
    @Transactional(readOnly = true)
    public CartDTO getCartByUserId(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return mapToDTO(cart);
    }

    @Override
    public CartDTO addToCart(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        if (!product.isActive()) {
            throw new BadRequestException("Product '" + product.getName() + "' is currently inactive and cannot be added to cart.");
        }

        // Check stock availability
        Optional<CartItem> existingItemOpt = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId());
        int currentCartQty = existingItemOpt.map(CartItem::getQuantity).orElse(0);
        int targetQty = currentCartQty + request.getQuantity();

        if (targetQty > product.getStockQuantity()) {
            throw new BadRequestException("Requested quantity (" + targetQty + ") exceeds available stock (" + product.getStockQuantity() + ") for product: " + product.getName());
        }

        if (existingItemOpt.isPresent()) {
            CartItem existingItem = existingItemOpt.get();
            existingItem.setQuantity(targetQty);
            cartItemRepository.save(existingItem);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(request.getQuantity());
            newItem.setPrice(product.getPrice());
            newItem.updateSubtotal();
            cart.getItems().add(newItem);
        }

        cart.recalculateTotalAmount();
        Cart savedCart = cartRepository.save(cart);
        return mapToDTO(savedCart);
    }

    @Override
    public CartDTO updateCartItemQuantity(Long userId, Long cartItemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(userId);

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", "id", cartItemId));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to user's cart");
        }

        Product product = cartItem.getProduct();
        if (request.getQuantity() > product.getStockQuantity()) {
            throw new BadRequestException("Requested quantity (" + request.getQuantity() + ") exceeds available stock (" + product.getStockQuantity() + ")");
        }

        cartItem.setQuantity(request.getQuantity());
        cartItemRepository.save(cartItem);

        cart.recalculateTotalAmount();
        Cart savedCart = cartRepository.save(cart);
        return mapToDTO(savedCart);
    }

    @Override
    public CartDTO removeCartItem(Long userId, Long cartItemId) {
        Cart cart = getOrCreateCart(userId);

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", "id", cartItemId));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to user's cart");
        }

        cart.getItems().removeIf(item -> item.getId().equals(cartItemId));
        cartItemRepository.delete(cartItem);

        cart.recalculateTotalAmount();
        Cart savedCart = cartRepository.save(cart);
        return mapToDTO(savedCart);
    }

    @Override
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cartRepository.save(cart);
    }

    private CartDTO mapToDTO(Cart cart) {
        List<CartItemDTO> itemDTOs = cart.getItems().stream()
                .map(item -> new CartItemDTO(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getImageUrl(),
                        item.getProduct().getUnit(),
                        item.getPrice(),
                        item.getQuantity(),
                        item.getSubtotal(),
                        item.getProduct().getStockQuantity()
                ))
                .collect(Collectors.toList());

        int totalItems = itemDTOs.stream().mapToInt(CartItemDTO::getQuantity).sum();

        return new CartDTO(
                cart.getId(),
                cart.getUser().getId(),
                itemDTOs,
                cart.getTotalAmount(),
                totalItems
        );
    }
}
