package com.dev.ebankbackend.services;

import com.dev.ebankbackend.dtos.AssistantCatalogFileDTO;
import com.dev.ebankbackend.dtos.AssistantConfigDTO;
import com.dev.ebankbackend.dtos.AssistantProviderDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AssistantConfigService {

    private final AssistantCatalogFileDTO catalog;
    private final Set<String> enabledProviderIds;

    public AssistantConfigService(
            ObjectMapper objectMapper,
            @Value("${assistant.providers.enabled:openai}") String enabledProviders
    ) throws IOException {
        this.catalog = loadCatalog(objectMapper);
        this.enabledProviderIds = parseEnabled(enabledProviders);
    }

    public AssistantConfigDTO getConfig() {
        AssistantConfigDTO config = new AssistantConfigDTO();
        config.setCatalogVersion(catalog.getVersion());

        List<AssistantProviderDTO> filtered = catalog.getProviders().stream()
                .filter(p -> enabledProviderIds.contains(p.getId()))
                .map(this::copyProvider)
                .collect(Collectors.toList());
        config.setProviders(filtered);
        return config;
    }

    private AssistantProviderDTO copyProvider(AssistantProviderDTO source) {
        AssistantProviderDTO copy = new AssistantProviderDTO();
        copy.setId(source.getId());
        copy.setName(source.getName());
        copy.setDocsUrl(source.getDocsUrl());
        copy.setDefaultModel(source.getDefaultModel());
        copy.setModels(source.getModels());
        return copy;
    }

    private static Set<String> parseEnabled(String raw) {
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private static AssistantCatalogFileDTO loadCatalog(ObjectMapper objectMapper) throws IOException {
        ClassPathResource resource = new ClassPathResource("assistant/model-catalog.json");
        try (InputStream in = resource.getInputStream()) {
            return objectMapper.readValue(in, AssistantCatalogFileDTO.class);
        }
    }
}