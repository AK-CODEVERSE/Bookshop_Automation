package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.dto.ReportDtos;
import com.alexandria.bookshop.entity.Book;
import com.alexandria.bookshop.entity.Order;
import com.alexandria.bookshop.entity.OrderItem;
import com.alexandria.bookshop.report.BestSellingBooksReportGenerator;
import com.alexandria.bookshop.report.InventoryReportGenerator;
import com.alexandria.bookshop.report.SalesReportGenerator;
import com.alexandria.bookshop.repository.BookRepository;
import com.alexandria.bookshop.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final SalesReportGenerator salesReportGenerator;
    private final InventoryReportGenerator inventoryReportGenerator;
    private final BestSellingBooksReportGenerator bestSellingBooksReportGenerator;
    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final InventoryService inventoryService;

    public ReportService(SalesReportGenerator salesReportGenerator,
                         InventoryReportGenerator inventoryReportGenerator,
                         BestSellingBooksReportGenerator bestSellingBooksReportGenerator,
                         OrderRepository orderRepository,
                         BookRepository bookRepository,
                         InventoryService inventoryService) {
        this.salesReportGenerator = salesReportGenerator;
        this.inventoryReportGenerator = inventoryReportGenerator;
        this.bestSellingBooksReportGenerator = bestSellingBooksReportGenerator;
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
        this.inventoryService = inventoryService;
    }

    public ReportDtos.SalesReportDto getDailySalesReport(LocalDate date) {
        return salesReportGenerator.generate(new SalesReportGenerator.SalesQuery("DAILY", date, null));
    }

    public ReportDtos.SalesReportDto getMonthlySalesReport(YearMonth month) {
        return salesReportGenerator.generate(new SalesReportGenerator.SalesQuery("MONTHLY", null, month));
    }

    public ReportDtos.InventoryReportDto getInventoryReport() {
        return inventoryReportGenerator.generate(null);
    }

    public List<ReportDtos.BestSellingBookDto> getBestSellingBooks(int limit) {
        return bestSellingBooksReportGenerator.generate(limit);
    }

    public List<BookDtos.BookResponse> getLowStockReport() {
        return inventoryService.getLowStockAlerts();
    }

    public ReportDtos.ReportSummaryDto getSummaryReport() {
        List<Order> activeOrders = orderRepository.findByStatusNotOrderByCreatedAtDesc("Cancelled");

        double totalRevenue = 0;
        long totalBooksSold = 0;
        double totalCreditsIssued = 0;
        Map<String, Double> genreBreakdown = new LinkedHashMap<>();
        Map<String, Double> paymentBreakdown = new LinkedHashMap<>();

        for (Order o : activeOrders) {
            totalRevenue += o.getTotal().doubleValue();
            totalCreditsIssued += o.getCreditsEarned().doubleValue();

            String method = o.getPayment() != null ? o.getPayment().getPaymentMethod().getLabel() : "Cash";
            paymentBreakdown.merge(method, o.getTotal().doubleValue(), Double::sum);

            for (OrderItem oi : o.getItems()) {
                totalBooksSold += oi.getQuantity();
                String genre = (oi.getBook() != null && oi.getBook().getCategory() != null)
                        ? oi.getBook().getCategory().getName()
                        : "Other";
                genreBreakdown.merge(genre, oi.getLineTotal().doubleValue(), Double::sum);
            }
        }

        List<Book> lowStockBooks = bookRepository.findLowStockBooks();

        ReportDtos.ReportSummaryDto summary = new ReportDtos.ReportSummaryDto();
        summary.setTotalRevenue(Math.round(totalRevenue * 100.0) / 100.0);
        summary.setTotalOrders(activeOrders.size());
        summary.setTotalBooksSold(totalBooksSold);
        summary.setTotalCreditsIssued(Math.round(totalCreditsIssued * 100.0) / 100.0);
        summary.setGenreBreakdown(genreBreakdown);
        summary.setPaymentBreakdown(paymentBreakdown);
        summary.setBestSellingBooks(bestSellingBooksReportGenerator.generate(5));
        summary.setLowStockAlertCount(lowStockBooks.size());
        return summary;
    }
}
