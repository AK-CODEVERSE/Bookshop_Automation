package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {
    List<InventoryTransaction> findAllByOrderByCreatedAtDesc();
    List<InventoryTransaction> findByBook_IdOrderByCreatedAtDesc(String bookId);
    void deleteByBook_Id(String bookId);
}
