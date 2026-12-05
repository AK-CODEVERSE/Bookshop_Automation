package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.BookRepository;
import com.alexandria.bookshop.repository.CategoryRepository;
import com.alexandria.bookshop.repository.InventoryTransactionRepository;
import com.alexandria.bookshop.repository.OrderItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Book management service demonstrating meaningful Method Overloading
 * in searchBooks(...) and checkAvailability(...) operations.
 */
@Service
@Transactional(readOnly = true)
public class BookService {

    private static final Logger log = LoggerFactory.getLogger(BookService.class);

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryTransactionRepository txRepository;
    private final OrderItemRepository orderItemRepository;
    private final EntityMapper mapper;

    public BookService(BookRepository bookRepository,
                       CategoryRepository categoryRepository,
                       InventoryTransactionRepository txRepository,
                       OrderItemRepository orderItemRepository,
                       EntityMapper mapper) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.txRepository = txRepository;
        this.orderItemRepository = orderItemRepository;
        this.mapper = mapper;
    }

    public List<BookDtos.BookResponse> getAllBooks() {
        return bookRepository.findAll().stream()
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());
    }

    public BookDtos.BookResponse getBookById(String id) {
        Book book = findEntityById(id);
        return mapper.toBookResponse(book);
    }

    // =========================================================================
    // Method Overloading Demonstration: searchBooks
    // =========================================================================

    /**
     * Overloaded Search 1: General query across title, author, ISBN, category, or ID.
     */
    public List<BookDtos.BookResponse> searchBooks(String query) {
        if (query == null || query.isBlank()) {
            return getAllBooks();
        }
        return bookRepository.searchAcrossFields(query.trim()).stream()
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());
    }

    /**
     * Overloaded Search 2: Filtered by search query AND category/genre.
     */
    public List<BookDtos.BookResponse> searchBooks(String query, String category) {
        List<Book> base = (query == null || query.isBlank())
                ? bookRepository.findAll()
                : bookRepository.searchAcrossFields(query.trim());

        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category.trim())) {
            String catLower = category.trim().toLowerCase();
            base = base.stream()
                    .filter(b -> b.getCategory() != null && b.getCategory().getName().equalsIgnoreCase(catLower))
                    .collect(Collectors.toList());
        }
        return base.stream().map(mapper::toBookResponse).collect(Collectors.toList());
    }

    /**
     * Overloaded Search 3: Filtered by query, category, and stock availability only.
     */
    public List<BookDtos.BookResponse> searchBooks(String query, String category, boolean onlyInStock) {
        List<BookDtos.BookResponse> filtered = searchBooks(query, category);
        if (onlyInStock) {
            return filtered.stream().filter(b -> b.getStock() > 0).collect(Collectors.toList());
        }
        return filtered;
    }

    // =========================================================================
    // Method Overloading Demonstration: checkAvailability
    // =========================================================================

    /**
     * Overloaded Availability 1: Check availability for at least 1 unit by Book ID.
     */
    public BookDtos.AvailabilityResponse checkAvailability(String bookId) {
        return checkAvailability(bookId, 1);
    }

    /**
     * Overloaded Availability 2: Check availability for an explicit requested quantity.
     */
    public BookDtos.AvailabilityResponse checkAvailability(String bookId, int requestedQuantity) {
        Book book = findEntityById(bookId);
        return new BookDtos.AvailabilityResponse(
                book.getId(),
                book.getTitle(),
                book.getStock(),
                requestedQuantity,
                book.isAvailable(requestedQuantity),
                book.isLowStock() || book.getStock() == 0
        );
    }

    @Transactional
    public BookDtos.BookResponse createBook(BookDtos.BookRequest req, String performedBy) {
        if (bookRepository.existsByIsbn(req.getIsbn().trim())) {
            throw new BadRequestException("A book with ISBN '" + req.getIsbn() + "' already exists");
        }
        Category category = resolveOrCreateCategory(req.getGenre());

        Book book = new Book();
        book.setId("book-" + UUID.randomUUID().toString().substring(0, 8));
        applyBookFields(book, req, category);
        Book saved = bookRepository.save(book);

        if (saved.getStock() > 0) {
            recordInventoryTx(saved, InventoryTransactionType.RESTOCK, saved.getStock(), 0, saved.getStock(),
                    saved.getId(), "Initial catalog entry stock", performedBy);
        }

        log.info("Created new book [id={}, title='{}', stock={}]", saved.getId(), saved.getTitle(), saved.getStock());
        return mapper.toBookResponse(saved);
    }

    @Transactional
    public BookDtos.BookResponse updateBook(String id, BookDtos.BookRequest req, String performedBy) {
        Book book = findEntityById(id);
        int previousStock = book.getStock();

        bookRepository.findByIsbn(req.getIsbn().trim()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new BadRequestException("ISBN '" + req.getIsbn() + "' is assigned to another title");
            }
        });

        Category category = resolveOrCreateCategory(req.getGenre());
        applyBookFields(book, req, category);
        Book saved = bookRepository.save(book);

        if (saved.getStock() != previousStock) {
            int delta = saved.getStock() - previousStock;
            recordInventoryTx(saved, InventoryTransactionType.MANUAL_ADJUSTMENT, delta, previousStock, saved.getStock(),
                    saved.getId(), "Book catalog update stock adjustment", performedBy);
        }

        return mapper.toBookResponse(saved);
    }

    @Transactional
    public BookDtos.BookResponse updateBookStock(String id, int newStock, String notes, String performedBy) {
        Book book = findEntityById(id);
        int previousStock = book.getStock();
        book.setStock(newStock);
        Book saved = bookRepository.save(book);

        int delta = newStock - previousStock;
        InventoryTransactionType type = delta >= 0 ? InventoryTransactionType.RESTOCK : InventoryTransactionType.MANUAL_ADJUSTMENT;
        recordInventoryTx(saved, type, delta, previousStock, newStock, saved.getId(),
                notes != null && !notes.isBlank() ? notes : "Manual stock count update", performedBy);

        return mapper.toBookResponse(saved);
    }

    @Transactional
    public void deleteBook(String id) {
        Book book = findEntityById(id);
        if (orderItemRepository.existsByBook_Id(id)) {
            throw new BadRequestException(
                "Cannot delete '" + book.getTitle() + "' because it has existing customer order history. Set stock to 0 instead."
            );
        }
        txRepository.deleteByBook_Id(id);
        bookRepository.delete(book);
        log.info("Deleted book [id={}, title='{}']", id, book.getTitle());
    }

    public Book findEntityById(String id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));
    }

    private Category resolveOrCreateCategory(String genreName) {
        String normalized = genreName != null && !genreName.isBlank() ? genreName.trim() : "Fiction";
        return categoryRepository.findByNameIgnoreCase(normalized)
                .orElseGet(() -> categoryRepository.save(new Category(normalized, normalized + " literary collection")));
    }

    private void applyBookFields(Book book, BookDtos.BookRequest req, Category category) {
        book.setTitle(req.getTitle().trim());
        book.setAuthor(req.getAuthor().trim());
        book.setIsbn(req.getIsbn().trim());
        book.setPrice(req.getPrice());
        book.setOriginalPrice(req.getOriginalPrice());
        book.setCategory(category);
        book.setCover(req.getCover() != null && !req.getCover().isBlank()
                ? req.getCover()
                : "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80");
        book.setStock(req.getStock());
        if (req.getLowStockThreshold() != null) {
            book.setLowStockThreshold(req.getLowStockThreshold());
        }
        book.setDescription(req.getDescription() != null ? req.getDescription() : "");
        book.setSynopsis(req.getSynopsis() != null ? req.getSynopsis() : (req.getDescription() != null ? req.getDescription() : ""));
        book.setSampleExcerpt(req.getSampleExcerpt() != null ? req.getSampleExcerpt() : "Excerpt available at store reading desk.");
        book.setPublisher(req.getPublisher() != null ? req.getPublisher() : "Alexandria Press");
        book.setFormat(req.getFormat() != null && !req.getFormat().isBlank() ? req.getFormat() : "Hardcover");
        book.setFeatured(req.isFeatured());
        book.setBestseller(req.isBestseller());
        book.setNewRelease(req.isNewRelease());
        book.setShelfLocation(req.getShelfLocation().trim());
        book.setSupplierCost(req.getSupplierCost());
    }

    private void recordInventoryTx(Book book, InventoryTransactionType type, int delta,
                                   int prev, int next, String refId, String notes, String performedBy) {
        InventoryTransaction tx = new InventoryTransaction();
        tx.setBook(book);
        tx.setTransactionType(type);
        tx.setQuantityDelta(delta);
        tx.setPreviousStock(prev);
        tx.setNewStock(next);
        tx.setReferenceId(refId);
        tx.setNotes(notes);
        tx.setPerformedBy(performedBy != null ? performedBy : "System");
        txRepository.save(tx);
    }
}
