package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("""
        SELECT oi.book.id, oi.title, oi.author, oi.isbn, SUM(oi.quantity), SUM(oi.lineTotal)
        FROM OrderItem oi
        WHERE oi.order.status <> 'Cancelled'
        GROUP BY oi.book.id, oi.title, oi.author, oi.isbn
        ORDER BY SUM(oi.quantity) DESC
        """)
    List<Object[]> findBestSellingBooksAggregate();

    boolean existsByBook_Id(String bookId);
}
