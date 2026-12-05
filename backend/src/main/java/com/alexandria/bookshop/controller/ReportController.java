package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.dto.ReportDtos;
import com.alexandria.bookshop.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/daily-sales")
    public ResponseEntity<ReportDtos.SalesReportDto> getDailySales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(reportService.getDailySalesReport(date));
    }

    @GetMapping("/monthly-sales")
    public ResponseEntity<ReportDtos.SalesReportDto> getMonthlySales(
            @RequestParam(required = false) String month) {
        YearMonth ym = (month != null && !month.isBlank()) ? YearMonth.parse(month) : YearMonth.now();
        return ResponseEntity.ok(reportService.getMonthlySalesReport(ym));
    }

    @GetMapping("/inventory")
    public ResponseEntity<ReportDtos.InventoryReportDto> getInventoryReport() {
        return ResponseEntity.ok(reportService.getInventoryReport());
    }

    @GetMapping("/best-selling-books")
    public ResponseEntity<List<ReportDtos.BestSellingBookDto>> getBestSellingBooks(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(reportService.getBestSellingBooks(limit));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<BookDtos.BookResponse>> getLowStockReport() {
        return ResponseEntity.ok(reportService.getLowStockReport());
    }

    @GetMapping("/summary")
    public ResponseEntity<ReportDtos.ReportSummaryDto> getSummaryReport() {
        return ResponseEntity.ok(reportService.getSummaryReport());
    }
}
