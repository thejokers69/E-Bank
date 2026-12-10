import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AssistantConfig,
  AssistantContext,
  AssistantMessage,
  AssistantService,
} from '../services/assistant.service';
import { AssistantPreferencesService } from '../services/assistant-preferences.service';
import { NumberFormatPipe } from '../pipes/number-format.pipe';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, NumberFormatPipe],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css'],
})
export class ChatbotComponent implements OnInit {
  messages: AssistantMessage[] = [];
  draft = '';
  context: AssistantContext | null = null;
  contextExpanded = false;
  contextLoading = true;
  contextError = '';
  config: AssistantConfig | null = null;
  configLoading = true;
  configError = '';
  chatLoading = false;
  errorMessage = '';

  constructor(
    private assistantService: AssistantService,
    readonly preferences: AssistantPreferencesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadConfig();
    this.loadContext();
  }

  get modelsForSelectedProvider() {
    const providerId = this.preferences.providerId();
    if (!this.config || !providerId) {
      return [];
    }
    return this.config.providers.find((p) => p.id === providerId)?.models ?? [];
  }

  get selectedModelMeta() {
    return this.preferences.selectedModel(this.config);
  }

  onProviderChange(providerId: string): void {
    if (!this.config) {
      return;
    }
    this.preferences.setProvider(this.config, providerId);
    this.cdr.detectChanges();
  }

  onModelChange(modelId: string): void {
    this.preferences.setModel(modelId);
    this.cdr.detectChanges();
  }

  loadConfig(): void {
    this.configLoading = true;
    this.configError = '';
    this.assistantService.getConfig().subscribe({
      next: (cfg) => {
        this.config = cfg;
        this.preferences.applyConfig(cfg);
        this.configLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.configError =
          err.error?.message || err.message || 'Could not load assistant configuration.';
        this.configLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadContext(): void {
    this.contextLoading = true;
    this.contextError = '';
    this.assistantService.getContext().subscribe({
      next: (ctx) => {
        this.context = ctx;
        this.contextLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.contextError =
          err.error?.message || err.message || 'Could not load bank context.';
        this.contextLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  send(): void {
    const text = this.draft.trim();
    if (!text || this.chatLoading) {
      return;
    }

    this.errorMessage = '';
    const userMessage: AssistantMessage = { role: 'user', content: text };
    this.messages = [...this.messages, userMessage];
    this.draft = '';
    this.chatLoading = true;
    this.cdr.detectChanges();

    const provider = this.preferences.providerId();
    const model = this.preferences.modelId();
    if (!provider || !model) {
      this.errorMessage = 'Select a provider and model before sending.';
      this.chatLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.assistantService.chat(this.messages, this.context, { provider, model }).subscribe({
      next: (reply) => {
        this.messages = [...this.messages, { role: 'assistant', content: reply }];
        this.chatLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Assistant request failed.';
        this.chatLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  clearThread(): void {
    this.messages = [];
    this.errorMessage = '';
    this.cdr.detectChanges();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }
}
