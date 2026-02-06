package com.example.springapp.service;

import com.example.springapp.dto.OrderDTO;
import com.example.springapp.dto.OrderItemDTO;
import com.example.springapp.exception.ResourceNotFoundException;
import com.example.springapp.model.*;
import com.example.springapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final FoodItemRepository foodItemRepository;
    private final UserRepository userRepository;

    @Transactional
    public OrderDTO placeOrder(String username, List<OrderItemDTO> items) {
        log.info("Placing order for user: {}, with {} items", username, items.size());
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> {
                    log.error("Order placement failed - user not found: {}", username);
                    return new ResourceNotFoundException("User not found");
                });

        Order order = Order.builder()
                .user(user)
                .status(Order.OrderStatus.PENDING)
                .orderItems(new ArrayList<>())
                .totalPrice(0.0)
                .build();

        double totalPrice = 0.0;

        for (OrderItemDTO itemDTO : items) {
            FoodItem foodItem = foodItemRepository.findById(itemDTO.getFoodItemId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Food item not found with id: " + itemDTO.getFoodItemId()));

            if (!foodItem.getAvailable()) {
                throw new RuntimeException("Food item '" + foodItem.getName() + "' is not available");
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .foodItem(foodItem)
                    .quantity(itemDTO.getQuantity())
                    .price(foodItem.getPrice() * itemDTO.getQuantity())
                    .build();

            order.getOrderItems().add(orderItem);
            totalPrice += orderItem.getPrice();
        }

        order.setTotalPrice(totalPrice);
        Order savedOrder = orderRepository.save(order);
        log.info("Order placed successfully - id: {}, total: {}, user: {}", savedOrder.getId(), totalPrice, username);
        return toDTO(savedOrder);
    }

    public List<OrderDTO> getOrdersByUser(String username) {
        log.debug("Fetching orders for user: {}", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderDTO updateOrderStatus(Long orderId, String status) {
        log.info("Updating order {} status to {}", orderId, status);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> {
                    log.error("Order status update failed - order not found with id: {}", orderId);
                    return new ResourceNotFoundException("Order not found with id: " + orderId);
                });
        Order.OrderStatus oldStatus = order.getStatus();
        order.setStatus(Order.OrderStatus.valueOf(status.toUpperCase()));
        log.info("Order {} status changed: {} -> {}", orderId, oldStatus, status.toUpperCase());
        return toDTO(orderRepository.save(order));
    }

    @Transactional
    public OrderDTO cancelOrder(Long orderId, String username) {
        log.info("User {} attempting to cancel order {}", username, orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> {
                    log.error("Cancel failed - order not found with id: {}", orderId);
                    return new ResourceNotFoundException("Order not found with id: " + orderId);
                });
        if (!order.getUser().getUsername().equals(username)) {
            log.warn("Cancel denied - user {} tried to cancel order {} owned by {}", username, orderId, order.getUser().getUsername());
            throw new RuntimeException("You can only cancel your own orders");
        }
        if (order.getStatus() != Order.OrderStatus.PENDING && order.getStatus() != Order.OrderStatus.CONFIRMED) {
            log.warn("Cancel denied - order {} has status {} (must be PENDING or CONFIRMED)", orderId, order.getStatus());
            throw new RuntimeException("Order can only be cancelled when status is PENDING or CONFIRMED");
        }
        order.setStatus(Order.OrderStatus.CANCELLED);
        log.info("Order {} cancelled successfully by user {}", orderId, username);
        return toDTO(orderRepository.save(order));
    }

    private OrderDTO toDTO(Order order) {
        List<OrderItemDTO> items = order.getOrderItems().stream()
                .map(item -> OrderItemDTO.builder()
                        .foodItemId(item.getFoodItem().getId())
                        .foodItemName(item.getFoodItem().getName())
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .build())
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .username(order.getUser().getUsername())
                .items(items)
                .totalPrice(order.getTotalPrice())
                .status(order.getStatus().name())
                .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
                .build();
    }
}
