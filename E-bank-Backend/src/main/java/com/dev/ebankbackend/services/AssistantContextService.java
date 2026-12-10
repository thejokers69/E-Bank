package com.dev.ebankbackend.services;

import com.dev.ebankbackend.dtos.AssistantAccountSummaryDTO;
import com.dev.ebankbackend.dtos.AssistantContextDTO;
import com.dev.ebankbackend.dtos.BankAccountDTO;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AssistantContextService {

    private static final int LATEST_ACCOUNTS_LIMIT = 5;

    private final BankAccountService bankAccountService;
    private final CustomerService customerService;

    public AssistantContextService(BankAccountService bankAccountService, CustomerService customerService) {
        this.bankAccountService = bankAccountService;
        this.customerService = customerService;
    }

    public AssistantContextDTO buildContext() {
        AssistantContextDTO context = new AssistantContextDTO();

        Long totalCustomers = customerService.getTotalNumberOfCustomers();
        context.setTotalCustomers(totalCustomers != null ? totalCustomers : 0L);

        Long totalAccounts = bankAccountService.getTotalNumberOfBankAccounts();
        context.setTotalAccounts(totalAccounts != null ? totalAccounts : 0L);

        Double totalBalance = bankAccountService.getTotalBalanceSum();
        context.setTotalBalanceSum(totalBalance != null ? totalBalance : 0.0);

        Double monthlySum = bankAccountService.getMonthlyTransactionSum();
        context.setMonthlyTransactionSum(monthlySum != null ? monthlySum : 0.0);

        List<BankAccountDTO> latest;
        try {
            latest = bankAccountService.getLatestBankAccounts();
        } catch (Exception ex) {
            latest = List.of();
        }
        if (latest == null) {
            latest = List.of();
        }

        context.setLatestAccounts(
                latest.stream()
                        .limit(LATEST_ACCOUNTS_LIMIT)
                        .map(this::toSummary)
                        .collect(Collectors.toList())
        );
        context.setGeneratedAt(Instant.now().toString());
        return context;
    }

    private AssistantAccountSummaryDTO toSummary(BankAccountDTO account) {
        String customerName = account.getCustomerDTO() != null ? account.getCustomerDTO().getName() : null;
        return new AssistantAccountSummaryDTO(
                account.getId(),
                account.getType(),
                account.getBalance(),
                account.getStatus(),
                customerName
        );
    }
}