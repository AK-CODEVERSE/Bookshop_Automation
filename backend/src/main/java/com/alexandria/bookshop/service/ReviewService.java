package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.OperationsDtos;
import com.alexandria.bookshop.entity.Review;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.BookRepository;
import com.alexandria.bookshop.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;
    private final EntityMapper mapper;

    public ReviewService(ReviewRepository reviewRepository,
                         BookRepository bookRepository,
                         EntityMapper mapper) {
        this.reviewRepository = reviewRepository;
        this.bookRepository = bookRepository;
        this.mapper = mapper;
    }

    public List<OperationsDtos.ReviewResponse> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(mapper::toReviewResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OperationsDtos.ReviewResponse createReview(OperationsDtos.ReviewRequest req) {
        Review review = new Review();
        review.setId("rev-" + UUID.randomUUID().toString().substring(0, 8));
        review.setBookId(req.getBookId());
        review.setBookTitle(req.getBookTitle());
        review.setCustomerId(req.getCustomerId());
        review.setCustomerName(req.getCustomerName());
        review.setRating(req.getRating());
        review.setComment(req.getComment());
        review.setVerifiedPurchase(req.isVerifiedPurchase());
        review.setCreatedAtLabel("Just now");
        review.setCreatedAt(LocalDateTime.now());
        Review saved = reviewRepository.save(review);

        if (req.getBookId() != null && !req.getBookId().isBlank()) {
            bookRepository.findById(req.getBookId()).ifPresent(book -> {
                int prevCount = book.getReviewCount();
                double newRating = ((book.getRating() * prevCount) + req.getRating()) / (prevCount + 1);
                book.setReviewCount(prevCount + 1);
                book.setRating(Math.round(newRating * 10.0) / 10.0);
                bookRepository.save(book);
            });
        }

        return mapper.toReviewResponse(saved);
    }
}
