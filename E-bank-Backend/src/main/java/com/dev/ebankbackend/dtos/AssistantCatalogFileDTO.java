package com.dev.ebankbackend.dtos;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AssistantCatalogFileDTO {
    private String version;
    private List<AssistantProviderDTO> providers = new ArrayList<>();
}