package com.alexandria.bookshop.dto;

import java.util.List;
import java.util.Map;

public class ReportDtos {

    public static class SalesReportDto {
        private String reportType; // DAILY or MONTHLY
        private String periodLabel;
        private long totalOrders;
        private long totalBooksSold;
        private double grossSubtotal;
        private double totalTaxCollected;
        private double totalCreditsRedeemed;
        private double netRevenue;
        private Map<String, Double> revenueByPaymentMethod;
        private List<OrderDtos.OrderResponse> orders;

        public String getReportType() { return reportType; }
        public void setReportType(String reportType) { this.reportType = reportType; }
        public String getPeriodLabel() { return periodLabel; }
        public void setPeriodLabel(String periodLabel) { this.periodLabel = periodLabel; }
        public long getTotalOrders() { return totalOrders; }
        public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }
        public long getTotalBooksSold() { return totalBooksSold; }
        public void setTotalBooksSold(long totalBooksSold) { this.totalBooksSold = totalBooksSold; }
        public double getGrossSubtotal() { return grossSubtotal; }
        public void setGrossSubtotal(double grossSubtotal) { this.grossSubtotal = grossSubtotal; }
        public double getTotalTaxCollected() { return totalTaxCollected; }
        public void setTotalTaxCollected(double totalTaxCollected) { this.totalTaxCollected = totalTaxCollected; }
        public double getTotalCreditsRedeemed() { return totalCreditsRedeemed; }
        public void setTotalCreditsRedeemed(double totalCreditsRedeemed) { this.totalCreditsRedeemed = totalCreditsRedeemed; }
        public double getNetRevenue() { return netRevenue; }
        public void setNetRevenue(double netRevenue) { this.netRevenue = netRevenue; }
        public Map<String, Double> getRevenueByPaymentMethod() { return revenueByPaymentMethod; }
        public void setRevenueByPaymentMethod(Map<String, Double> revenueByPaymentMethod) { this.revenueByPaymentMethod = revenueByPaymentMethod; }
        public List<OrderDtos.OrderResponse> getOrders() { return orders; }
        public void setOrders(List<OrderDtos.OrderResponse> orders) { this.orders = orders; }
    }

    public static class InventoryReportDto {
        private int totalTitles;
        private int totalUnitsInStock;
        private int outOfStockCount;
        private int lowStockCount;
        private double totalWholesaleValuation;
        private double totalRetailValuation;
        private List<BookDtos.BookResponse> lowStockBooks;
        private List<BookDtos.BookResponse> outOfStockBooks;
        private List<BookDtos.BookResponse> allBooks;

        public int getTotalTitles() { return totalTitles; }
        public void setTotalTitles(int totalTitles) { this.totalTitles = totalTitles; }
        public int getTotalUnitsInStock() { return totalUnitsInStock; }
        public void setTotalUnitsInStock(int totalUnitsInStock) { this.totalUnitsInStock = totalUnitsInStock; }
        public int getOutOfStockCount() { return outOfStockCount; }
        public void setOutOfStockCount(int outOfStockCount) { this.outOfStockCount = outOfStockCount; }
        public int getLowStockCount() { return lowStockCount; }
        public void setLowStockCount(int lowStockCount) { this.lowStockCount = lowStockCount; }
        public double getTotalWholesaleValuation() { return totalWholesaleValuation; }
        public void setTotalWholesaleValuation(double totalWholesaleValuation) { this.totalWholesaleValuation = totalWholesaleValuation; }
        public double getTotalRetailValuation() { return totalRetailValuation; }
        public void setTotalRetailValuation(double totalRetailValuation) { this.totalRetailValuation = totalRetailValuation; }
        public List<BookDtos.BookResponse> getLowStockBooks() { return lowStockBooks; }
        public void setLowStockBooks(List<BookDtos.BookResponse> lowStockBooks) { this.lowStockBooks = lowStockBooks; }
        public List<BookDtos.BookResponse> getOutOfStockBooks() { return outOfStockBooks; }
        public void setOutOfStockBooks(List<BookDtos.BookResponse> outOfStockBooks) { this.outOfStockBooks = outOfStockBooks; }
        public List<BookDtos.BookResponse> getAllBooks() { return allBooks; }
        public void setAllBooks(List<BookDtos.BookResponse> allBooks) { this.allBooks = allBooks; }
    }

    public static class BestSellingBookDto {
        private String bookId;
        private String title;
        private String author;
        private String isbn;
        private long unitsSold;
        private double totalRevenue;

        public BestSellingBookDto() {}
        public BestSellingBookDto(String bookId, String title, String author, String isbn, long unitsSold, double totalRevenue) {
            this.bookId = bookId;
            this.title = title;
            this.author = author;
            this.isbn = isbn;
            this.unitsSold = unitsSold;
            this.totalRevenue = totalRevenue;
        }

        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
        public String getIsbn() { return isbn; }
        public void setIsbn(String isbn) { this.isbn = isbn; }
        public long getUnitsSold() { return unitsSold; }
        public void setUnitsSold(long unitsSold) { this.unitsSold = unitsSold; }
        public double getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }
    }

    public static class ReportSummaryDto {
        private double totalRevenue;
        private long totalOrders;
        private long totalBooksSold;
        private double totalCreditsIssued;
        private Map<String, Double> genreBreakdown;
        private Map<String, Double> paymentBreakdown;
        private List<BestSellingBookDto> bestSellingBooks;
        private int lowStockAlertCount;

        public double getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(double totalRevenue) { this.totalRevenue = totalRevenue; }
        public long getTotalOrders() { return totalOrders; }
        public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }
        public long getTotalBooksSold() { return totalBooksSold; }
        public void setTotalBooksSold(long totalBooksSold) { this.totalBooksSold = totalBooksSold; }
        public double getTotalCreditsIssued() { return totalCreditsIssued; }
        public void setTotalCreditsIssued(double totalCreditsIssued) { this.totalCreditsIssued = totalCreditsIssued; }
        public Map<String, Double> getGenreBreakdown() { return genreBreakdown; }
        public void setGenreBreakdown(Map<String, Double> genreBreakdown) { this.genreBreakdown = genreBreakdown; }
        public Map<String, Double> getPaymentBreakdown() { return paymentBreakdown; }
        public void setPaymentBreakdown(Map<String, Double> paymentBreakdown) { this.paymentBreakdown = paymentBreakdown; }
        public List<BestSellingBookDto> getBestSellingBooks() { return bestSellingBooks; }
        public void setBestSellingBooks(List<BestSellingBookDto> bestSellingBooks) { this.bestSellingBooks = bestSellingBooks; }
        public int getLowStockAlertCount() { return lowStockAlertCount; }
        public void setLowStockAlertCount(int lowStockAlertCount) { this.lowStockAlertCount = lowStockAlertCount; }
    }
}
