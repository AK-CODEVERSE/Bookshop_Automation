package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.OrderDtos;
import com.alexandria.bookshop.security.BookshopUserDetails;
import com.alexandria.bookshop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'CUSTOMER', 'VENDOR')")
    public ResponseEntity<List<OrderDtos.OrderResponse>> getAllOrders(
            @AuthenticationPrincipal BookshopUserDetails principal) {
        if (principal != null && "ROLE_CUSTOMER".equals(principal.getAuthorityRole())) {
            return ResponseEntity.ok(orderService.getOrdersByCustomer(principal.getId()));
        }
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'CUSTOMER')")
    public ResponseEntity<List<OrderDtos.OrderResponse>> getOrdersByCustomer(@PathVariable String customerId) {
        return ResponseEntity.ok(orderService.getOrdersByCustomer(customerId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'CUSTOMER')")
    public ResponseEntity<OrderDtos.OrderResponse> getOrderById(@PathVariable String id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'CUSTOMER')")
    public ResponseEntity<OrderDtos.OrderResponse> createOrder(
            @Valid @RequestBody OrderDtos.CreateOrderRequest req,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "Checkout";
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(req, actor));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'CUSTOMER')")
    public ResponseEntity<OrderDtos.OrderResponse> cancelOrder(
            @PathVariable String id,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "System";
        return ResponseEntity.ok(orderService.cancelOrder(id, actor));
    }
}
