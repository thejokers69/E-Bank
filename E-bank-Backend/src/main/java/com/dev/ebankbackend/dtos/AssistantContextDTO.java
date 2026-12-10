package com.dev.ebankbackend.dtos;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AssistantContextDTO {
    private Long totalCustomers;
    private Long totalAccounts;
    private Double totalBalanceSum;
    private Double monthlyTransactionSum;
    private List<AssistantAccountSummaryDTO> latestAccounts = new ArrayList<>();
    private String generatedAt;
}