package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByCustomerRefIdOrderByCreatedAtDesc(String customerRefId);
    List<Order> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String customerEmail);
    Optional<Order> findByInvoiceNumber(String invoiceNumber);
    List<Order> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    List<Order> findByStatusNotOrderByCreatedAtDesc(String status);
}
