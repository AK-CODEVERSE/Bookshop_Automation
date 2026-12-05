package com.alexandria.bookshop.report;

import com.alexandria.bookshop.dto.BookDtos;
import com.alexandria.bookshop.dto.ReportDtos;
import com.alexandria.bookshop.entity.Book;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.BookRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class InventoryReportGenerator implements ReportGenerator<ReportDtos.InventoryReportDto, Void> {

    private final BookRepository bookRepository;
    private final EntityMapper mapper;

    public InventoryReportGenerator(BookRepository bookRepository, EntityMapper mapper) {
        this.bookRepository = bookRepository;
        this.mapper = mapper;
    }

    @Override
    public String getReportName() {
        return "Current Inventory & Low-Stock Valuation Report";
    }

    @Override
    public ReportDtos.InventoryReportDto generate(Void unused) {
        List<Book> books = bookRepository.findAll();

        int totalUnits = books.stream().mapToInt(Book::getStock).sum();
        double wholesaleVal = books.stream()
                .mapToDouble(b -> b.getSupplierCost().doubleValue() * b.getStock())
                .sum();
        double retailVal = books.stream()
                .mapToDouble(b -> b.getPrice().doubleValue() * b.getStock())
                .sum();

        List<BookDtos.BookResponse> allDtos = books.stream()
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());

        List<BookDtos.BookResponse> lowStock = books.stream()
                .filter(Book::isLowStock)
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());

        List<BookDtos.BookResponse> outOfStock = books.stream()
                .filter(b -> b.getStock() == 0)
                .map(mapper::toBookResponse)
                .collect(Collectors.toList());

        ReportDtos.InventoryReportDto dto = new ReportDtos.InventoryReportDto();
        dto.setTotalTitles(books.size());
        dto.setTotalUnitsInStock(totalUnits);
        dto.setOutOfStockCount(outOfStock.size());
        dto.setLowStockCount(lowStock.size());
        dto.setTotalWholesaleValuation(Math.round(wholesaleVal * 100.0) / 100.0);
        dto.setTotalRetailValuation(Math.round(retailVal * 100.0) / 100.0);
        dto.setLowStockBooks(lowStock);
        dto.setOutOfStockBooks(outOfStock);
        dto.setAllBooks(allDtos);
        return dto;
    }
}
