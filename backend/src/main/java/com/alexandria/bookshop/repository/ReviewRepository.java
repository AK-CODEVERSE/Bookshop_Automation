package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, String> {
    List<Review> findAllByOrderByCreatedAtDesc();
    List<Review> findByBookIdOrderByCreatedAtDesc(String bookId);
}
