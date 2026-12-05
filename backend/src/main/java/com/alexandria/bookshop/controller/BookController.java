package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.security.BookshopUserDetails;
import com.alexandria.bookshop.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public ResponseEntity<List<BookDtos.BookResponse>> getAllBooks() {
        return ResponseEntity.ok(bookService.getAllBooks());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookDtos.BookResponse> getBookById(@PathVariable String id) {
        return ResponseEntity.ok(bookService.getBookById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<BookDtos.BookResponse>> searchBooks(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean inStockOnly) {
        if (Boolean.TRUE.equals(inStockOnly)) {
            return ResponseEntity.ok(bookService.searchBooks(q, category, true));
        }
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(bookService.searchBooks(q, category));
        }
        return ResponseEntity.ok(bookService.searchBooks(q));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<BookDtos.AvailabilityResponse> checkAvailability(
            @PathVariable String id,
            @RequestParam(required = false) Integer quantity) {
        if (quantity != null) {
            return ResponseEntity.ok(bookService.checkAvailability(id, quantity));
        }
        return ResponseEntity.ok(bookService.checkAvailability(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ResponseEntity<BookDtos.BookResponse> createBook(
            @Valid @RequestBody BookDtos.BookRequest req,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "System";
        return ResponseEntity.status(HttpStatus.CREATED).body(bookService.createBook(req, actor));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'VENDOR')")
    public ResponseEntity<BookDtos.BookResponse> updateBook(
            @PathVariable String id,
            @Valid @RequestBody BookDtos.BookRequest req,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "System";
        return ResponseEntity.ok(bookService.updateBook(id, req, actor));
    }

    @PatchMapping("/{id}/stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ResponseEntity<BookDtos.BookResponse> updateStock(
            @PathVariable String id,
            @Valid @RequestBody BookDtos.StockUpdateRequest req,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "System";
        return ResponseEntity.ok(bookService.updateBookStock(id, req.getStock(), req.getNotes(), actor));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteBook(@PathVariable String id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(Map.of("message", "Book deleted successfully", "id", id));
    }
}
