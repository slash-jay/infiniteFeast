package com.example.springapp.controller;

import com.example.springapp.dto.*;
import com.example.springapp.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Order management endpoints")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;

    @PostMapping
    @Operation(summary = "Place a new order (User)",
            description = "Creates a new order with a list of food items and quantities")
    public ResponseEntity<OrderDTO> placeOrder(@Valid @RequestBody OrderRequest orderRequest,
                                                Authentication authentication) {
        log.info("Order placed by user: {}, items count: {}", authentication.getName(), orderRequest.getItems().size());
        OrderDTO order = orderService.placeOrder(authentication.getName(), orderRequest.getItems());
        log.info("Order created with id: {}, total: {}", order.getId(), order.getTotalPrice());
        return new ResponseEntity<>(order, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @Operation(summary = "Get my orders (User)",
            description = "Returns all orders placed by the currently logged-in user")
    public ResponseEntity<List<OrderDTO>> getMyOrders(Authentication authentication) {
        log.info("Fetching orders for user: {}", authentication.getName());
        List<OrderDTO> orders = orderService.getOrdersByUser(authentication.getName());
        log.debug("Returned {} orders for user: {}", orders.size(), authentication.getName());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all orders (Admin only)",
            description = "Returns all orders from all users")
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        log.info("Admin fetching all orders");
        List<OrderDTO> orders = orderService.getAllOrders();
        log.debug("Returned {} total orders", orders.size());
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update order status (Admin only)",
            description = "Updates order status: PENDING, CONFIRMED, PREPARING, READY, DELIVERED, CANCELLED")
    public ResponseEntity<OrderDTO> updateOrderStatus(@PathVariable Long id,
                                                       @RequestParam String status) {
        log.info("Admin updating order id: {} to status: {}", id, status);
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel an order (User)",
            description = "User can cancel their own order only when status is PENDING or CONFIRMED")
    public ResponseEntity<OrderDTO> cancelOrder(@PathVariable Long id,
                                                 Authentication authentication) {
        log.info("User {} cancelling order id: {}", authentication.getName(), id);
        return ResponseEntity.ok(orderService.cancelOrder(id, authentication.getName()));
    }
}
