package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.dto.ManagementDtos;
import com.alexandria.bookshop.entity.Book;
import com.alexandria.bookshop.entity.InventoryTransaction;
import com.alexandria.bookshop.entity.InventoryTransactionType;
import com.alexandria.bookshop.exception.InsufficientStockException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.BookRepository;
import com.alexandria.bookshop.repository.InventoryTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class InventoryService {

    private final BookRepository bookRepository;
    private final InventoryTransactionRepository txRepository;
    private final EntityMapper mapper;

    public InventoryService(BookRepository bookRepository,
                            InventoryTransactionRepository txRepository,
                            EntityMapper mapper) {
        this.bookRepository = bookRepository;
        this.txRepository = txRepository;
        this.mapper = mapper;
    }

    public List<BookDtos.BookResponse> getLowStockAlerts() {
        return bookRepository.findLowStockBooks().stream()
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());
    }

    public List<ManagementDtos.InventoryTransactionDto> getAllTransactions() {
        return txRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(mapper::toInventoryTxDto)
                .collect(Collectors.toList());
    }

    public List<ManagementDtos.InventoryTransactionDto> getTransactionsForBook(String bookId) {
        return txRepository.findByBook_IdOrderByCreatedAtDesc(bookId).stream()
                .map(mapper::toInventoryTxDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deductStockForSale(Book book, int quantity, String orderId, String actor) {
        if (!book.isAvailable(quantity)) {
            throw new InsufficientStockException(
                    "Insufficient stock for '" + book.getTitle() + "'. Available: " + book.getStock() + ", Requested: " + quantity
            );
        }
        int prev = book.getStock();
        book.deductStock(quantity);
        bookRepository.save(book);

        recordTransaction(book, InventoryTransactionType.SALE, -quantity, prev, book.getStock(),
                orderId, "Order checkout stock deduction", actor);
    }

    @Transactional
    public void restoreStockForCancellation(Book book, int quantity, String orderId, String actor) {
        int prev = book.getStock();
        book.addStock(quantity);
        bookRepository.save(book);

        recordTransaction(book, InventoryTransactionType.CANCELLATION_RESTORE, quantity, prev, book.getStock(),
                orderId, "Order cancellation stock restoration", actor);
    }

    @Transactional
    public void restockFromShipment(Book book, int quantity, String shipmentId, String actor) {
        int prev = book.getStock();
        book.addStock(quantity);
        bookRepository.save(book);

        recordTransaction(book, InventoryTransactionType.SHIPMENT_INTAKE, quantity, prev, book.getStock(),
                shipmentId, "Vendor supply shipment accepted into inventory", actor);
    }

    private void recordTransaction(Book book, InventoryTransactionType type, int delta,
                                   int prev, int next, String refId, String notes, String actor) {
        InventoryTransaction tx = new InventoryTransaction();
        tx.setBook(book);
        tx.setTransactionType(type);
        tx.setQuantityDelta(delta);
        tx.setPreviousStock(prev);
        tx.setNewStock(next);
        tx.setReferenceId(refId);
        tx.setNotes(notes);
        tx.setPerformedBy(actor != null ? actor : "System");
        txRepository.save(tx);
    }
}
