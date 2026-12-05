package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.dto.ManagementDtos;
import com.alexandria.bookshop.service.InventoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<BookDtos.BookResponse>> getLowStockAlerts() {
        return ResponseEntity.ok(inventoryService.getLowStockAlerts());
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<ManagementDtos.InventoryTransactionDto>> getAllTransactions() {
        return ResponseEntity.ok(inventoryService.getAllTransactions());
    }

    @GetMapping("/books/{bookId}/transactions")
    public ResponseEntity<List<ManagementDtos.InventoryTransactionDto>> getBookTransactions(@PathVariable String bookId) {
        return ResponseEntity.ok(inventoryService.getTransactionsForBook(bookId));
    }
}
