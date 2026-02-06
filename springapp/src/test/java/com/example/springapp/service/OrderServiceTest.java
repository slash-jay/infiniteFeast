package com.example.springapp.service;

import com.example.springapp.dto.OrderDTO;
import com.example.springapp.dto.OrderItemDTO;
import com.example.springapp.exception.ResourceNotFoundException;
import com.example.springapp.model.*;
import com.example.springapp.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private FoodItemRepository foodItemRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrderService orderService;

    private User buildUser(String username) {
        return User.builder().id(1L).username(username).email(username + "@test.com")
                .password("encoded").role(User.Role.USER).build();
    }

    private FoodItem buildFoodItem(Long id, String name, Double price) {
        return FoodItem.builder().id(id).name(name).price(price).available(true).build();
    }

    private Order buildOrder(Long id, User user, Order.OrderStatus status) {
        Order order = Order.builder()
                .id(id).user(user).status(status)
                .totalPrice(25.0).orderItems(new ArrayList<>()).build();
        FoodItem fi = buildFoodItem(1L, "Burger", 12.50);
        OrderItem oi = OrderItem.builder().id(1L).order(order).foodItem(fi).quantity(2).price(25.0).build();
        order.getOrderItems().add(oi);
        return order;
    }

    @Test
    void should_PlaceOrder_Successfully() {
        User user = buildUser("john");
        FoodItem burger = buildFoodItem(1L, "Burger", 12.50);

        when(userRepository.findByUsername("john")).thenReturn(Optional.of(user));
        when(foodItemRepository.findById(1L)).thenReturn(Optional.of(burger));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order o = invocation.getArgument(0);
            o.setId(100L);
            o.setCreatedAt(LocalDateTime.now());
            return o;
        });

        List<OrderItemDTO> items = List.of(
                OrderItemDTO.builder().foodItemId(1L).quantity(2).build()
        );

        OrderDTO result = orderService.placeOrder("john", items);

        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals(25.0, result.getTotalPrice());
        assertEquals("PENDING", result.getStatus());
    }

    @Test
    void should_ThrowException_When_UserNotFound_OnPlaceOrder() {
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> orderService.placeOrder("ghost", List.of()));
    }

    @Test
    void should_ThrowException_When_FoodItemUnavailable() {
        User user = buildUser("john");
        FoodItem unavailable = FoodItem.builder().id(5L).name("OldBurger").price(10.0).available(false).build();

        when(userRepository.findByUsername("john")).thenReturn(Optional.of(user));
        when(foodItemRepository.findById(5L)).thenReturn(Optional.of(unavailable));

        List<OrderItemDTO> items = List.of(
                OrderItemDTO.builder().foodItemId(5L).quantity(1).build()
        );

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> orderService.placeOrder("john", items));
        assertTrue(ex.getMessage().contains("not available"));
    }

    @Test
    void should_ReturnOrdersByUser() {
        User user = buildUser("john");
        Order order = buildOrder(1L, user, Order.OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        when(userRepository.findByUsername("john")).thenReturn(Optional.of(user));
        when(orderRepository.findByUserIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(order));

        List<OrderDTO> result = orderService.getOrdersByUser("john");

        assertEquals(1, result.size());
        assertEquals("john", result.get(0).getUsername());
    }

    @Test
    void should_UpdateOrderStatus() {
        User user = buildUser("john");
        Order order = buildOrder(1L, user, Order.OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenReturn(order);

        OrderDTO result = orderService.updateOrderStatus(1L, "CONFIRMED");

        assertEquals("CONFIRMED", result.getStatus());
    }

    @Test
    void should_CancelOrder_When_StatusIsPending() {
        User user = buildUser("john");
        Order order = buildOrder(1L, user, Order.OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenReturn(order);

        OrderDTO result = orderService.cancelOrder(1L, "john");

        assertEquals("CANCELLED", result.getStatus());
    }

    @Test
    void should_ThrowException_When_CancellingOthersOrder() {
        User user = buildUser("john");
        Order order = buildOrder(1L, user, Order.OrderStatus.PENDING);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> orderService.cancelOrder(1L, "jane"));
        assertTrue(ex.getMessage().contains("only cancel your own"));
    }

    @Test
    void should_ThrowException_When_CancellingDeliveredOrder() {
        User user = buildUser("john");
        Order order = buildOrder(1L, user, Order.OrderStatus.DELIVERED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> orderService.cancelOrder(1L, "john"));
        assertTrue(ex.getMessage().contains("PENDING or CONFIRMED"));
    }

    @Test
    void should_ReturnAllOrders_ForAdmin() {
        User user = buildUser("john");
        Order order1 = buildOrder(1L, user, Order.OrderStatus.PENDING);
        Order order2 = buildOrder(2L, user, Order.OrderStatus.DELIVERED);
        order1.setCreatedAt(LocalDateTime.now());
        order2.setCreatedAt(LocalDateTime.now());

        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(Arrays.asList(order1, order2));

        List<OrderDTO> result = orderService.getAllOrders();

        assertEquals(2, result.size());
    }
}
