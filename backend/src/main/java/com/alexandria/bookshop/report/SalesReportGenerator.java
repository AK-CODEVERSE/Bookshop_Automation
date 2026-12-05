package com.alexandria.bookshop.report;

import com.alexandria.bookshop.dto.OrderDtos;
import com.alexandria.bookshop.dto.ReportDtos;
import com.alexandria.bookshop.entity.Order;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.OrderRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class SalesReportGenerator implements ReportGenerator<ReportDtos.SalesReportDto, SalesReportGenerator.SalesQuery> {

    public record SalesQuery(String reportType, LocalDate date, YearMonth month) {}

    private final OrderRepository orderRepository;
    private final EntityMapper mapper;

    public SalesReportGenerator(OrderRepository orderRepository, EntityMapper mapper) {
        this.orderRepository = orderRepository;
        this.mapper = mapper;
    }

    @Override
    public String getReportName() {
        return "Sales Performance Report";
    }

    @Override
    public ReportDtos.SalesReportDto generate(SalesQuery query) {
        LocalDateTime start;
        LocalDateTime end;
        String periodLabel;

        if ("DAILY".equalsIgnoreCase(query.reportType())) {
            LocalDate target = query.date() != null ? query.date() : LocalDate.now();
            start = target.atStartOfDay();
            end = target.plusDays(1).atStartOfDay().minusNanos(1);
            periodLabel = target.toString();
        } else {
            YearMonth ym = query.month() != null ? query.month() : YearMonth.now();
            start = ym.atDay(1).atStartOfDay();
            end = ym.atEndOfMonth().plusDays(1).atStartOfDay().minusNanos(1);
            periodLabel = ym.toString();
        }

        List<Order> orders = orderRepository.findByCreatedAtBetween(start, end)
                .stream()
                .filter(o -> !"Cancelled".equalsIgnoreCase(o.getStatus()))
                .collect(Collectors.toList());

        long booksSold = orders.stream()
                .flatMap(o -> o.getItems().stream())
                .mapToLong(i -> i.getQuantity())
                .sum();

        double subtotal = orders.stream().mapToDouble(o -> o.getSubtotal().doubleValue()).sum();
        double tax = orders.stream().mapToDouble(o -> o.getTax().doubleValue()).sum();
        double credits = orders.stream().mapToDouble(o -> o.getCreditsUsed().doubleValue()).sum();
        double revenue = orders.stream().mapToDouble(o -> o.getTotal().doubleValue()).sum();

        Map<String, Double> byMethod = new LinkedHashMap<>();
        for (Order o : orders) {
            String method = o.getPayment() != null ? o.getPayment().getPaymentMethod().getLabel() : "Cash";
            byMethod.merge(method, o.getTotal().doubleValue(), Double::sum);
        }

        List<OrderDtos.OrderResponse> orderDtos = orders.stream()
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());

        ReportDtos.SalesReportDto report = new ReportDtos.SalesReportDto();
        report.setReportType(query.reportType().toUpperCase());
        report.setPeriodLabel(periodLabel);
        report.setTotalOrders(orders.size());
        report.setTotalBooksSold(booksSold);
        report.setGrossSubtotal(round2(subtotal));
        report.setTotalTaxCollected(round2(tax));
        report.setTotalCreditsRedeemed(round2(credits));
        report.setNetRevenue(round2(revenue));
        report.setRevenueByPaymentMethod(byMethod);
        report.setOrders(orderDtos);
        return report;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
