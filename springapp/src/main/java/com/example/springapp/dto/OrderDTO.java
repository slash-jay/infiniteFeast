package com.example.springapp.dto;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private Long id;
    private String username;
    private List<OrderItemDTO> items;
    private Double totalPrice;
    private String status;
    private String createdAt;
}
