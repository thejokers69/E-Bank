import { Injectable, signal } from '@angular/core';
import {
  AssistantConfig,
  AssistantProvider,
} from './assistant.service';

const STORAGE_PROVIDER = 'eb-assistant-provider';
const STORAGE_MODEL = 'eb-assistant-model';

@Injectable({
  providedIn: 'root',
})
export class AssistantPreferencesService {
  readonly providerId = signal<string | null>(null);
  readonly modelId = signal<string | null>(null);

  applyConfig(config: AssistantConfig): void {
    const savedProvider = localStorage.getItem(STORAGE_PROVIDER);
    const savedModel = localStorage.getItem(STORAGE_MODEL);

    if (savedProvider && savedModel && this.isValidPair(config, savedProvider, savedModel)) {
      this.providerId.set(savedProvider);
      this.modelId.set(savedModel);
      return;
    }

    const first = config.providers[0];
    if (!first) {
      this.providerId.set(null);
      this.modelId.set(null);
      return;
    }

    const model = first.defaultModel || first.models[0]?.id || null;
    this.providerId.set(first.id);
    this.modelId.set(model);
    this.persist();
  }

  setProvider(config: AssistantConfig, providerId: string): void {
    const provider = config.providers.find((p) => p.id === providerId);
    if (!provider) {
      return;
    }
    const currentModel = this.modelId();
    const modelStillValid =
      currentModel && provider.models.some((m) => m.id === currentModel);
    this.providerId.set(providerId);
    this.modelId.set(
      modelStillValid ? currentModel : provider.defaultModel || provider.models[0]?.id || null
    );
    this.persist();
  }

  setModel(modelId: string): void {
    this.modelId.set(modelId);
    this.persist();
  }

  selectedModel(config: AssistantConfig | null): AssistantProvider['models'][number] | null {
    if (!config) {
      return null;
    }
    const provider = config.providers.find((p) => p.id === this.providerId());
    if (!provider) {
      return null;
    }
    return provider.models.find((m) => m.id === this.modelId()) ?? null;
  }

  private isValidPair(config: AssistantConfig, providerId: string, modelId: string): boolean {
    const provider = config.providers.find((p) => p.id === providerId);
    if (!provider) {
      return false;
    }
    return provider.models.some((m) => m.id === modelId);
  }

  private persist(): void {
    const provider = this.providerId();
    const model = this.modelId();
    if (provider && model) {
      localStorage.setItem(STORAGE_PROVIDER, provider);
      localStorage.setItem(STORAGE_MODEL, model);
    }
  }
}
