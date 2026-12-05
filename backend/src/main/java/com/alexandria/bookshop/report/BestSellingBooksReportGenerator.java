package com.alexandria.bookshop.report;

import com.alexandria.bookshop.dto.ReportDtos;
import com.alexandria.bookshop.repository.OrderItemRepository;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class BestSellingBooksReportGenerator implements ReportGenerator<List<ReportDtos.BestSellingBookDto>, Integer> {

    private final OrderItemRepository orderItemRepository;

    public BestSellingBooksReportGenerator(OrderItemRepository orderItemRepository) {
        this.orderItemRepository = orderItemRepository;
    }

    @Override
    public String getReportName() {
        return "Best-Selling Titles Leaderboard Report";
    }

    @Override
    public List<ReportDtos.BestSellingBookDto> generate(Integer limit) {
        int maxResults = (limit != null && limit > 0) ? limit : 10;
        return orderItemRepository.findBestSellingBooksAggregate()
                .stream()
                .limit(maxResults)
                .map(row -> new ReportDtos.BestSellingBookDto(
                        (String) row[0],
                        (String) row[1],
                        (String) row[2],
                        (String) row[3],
                        ((Number) row[4]).longValue(),
                        row[5] instanceof BigDecimal bd ? bd.doubleValue() : ((Number) row[5]).doubleValue()
                ))
                .collect(Collectors.toList());
    }
}
