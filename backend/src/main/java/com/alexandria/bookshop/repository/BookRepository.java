package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, String> {
    Optional<Book> findByIsbn(String isbn);
    boolean existsByIsbn(String isbn);
    List<Book> findByTitleContainingIgnoreCase(String title);
    List<Book> findByAuthorContainingIgnoreCase(String author);
    List<Book> findByCategory_NameIgnoreCase(String categoryName);
    List<Book> findByStockLessThanEqual(int threshold);

    @Query("SELECT b FROM Book b WHERE b.stock <= b.lowStockThreshold ORDER BY b.stock ASC")
    List<Book> findLowStockBooks();

    @Query("""
        SELECT b FROM Book b
        WHERE LOWER(b.title) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.author) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.category.name) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(b.id) LIKE LOWER(CONCAT('%', :q, '%'))
        """)
    List<Book> searchAcrossFields(@Param("q") String query);
}
