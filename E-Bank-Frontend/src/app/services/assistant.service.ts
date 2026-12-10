import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ExecutionMethod, Functions } from 'appwrite';
import { from, Observable, throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { appwriteClient } from '../lib/appwrite';

export type AssistantRole = 'user' | 'assistant';

export interface AssistantMessage {
  role: AssistantRole;
  content: string;
}

export interface AssistantAccountSummary {
  id: string;
  type: string;
  balance: number;
  status: string;
  customerName?: string;
}

export interface AssistantContext {
  totalCustomers: number;
  totalAccounts: number;
  totalBalanceSum: number;
  monthlyTransactionSum: number;
  latestAccounts: AssistantAccountSummary[];
  generatedAt: string;
}

export interface AssistantModel {
  id: string;
  label: string;
  docsUrl?: string;
}

export interface AssistantProvider {
  id: string;
  name: string;
  docsUrl?: string;
  defaultModel: string;
  models: AssistantModel[];
}

export interface AssistantConfig {
  catalogVersion?: string;
  providers: AssistantProvider[];
}

export interface AssistantChatOptions {
  provider: string;
  model: string;
}

@Injectable({
  providedIn: 'root',
})
export class AssistantService {
  private readonly functions = new Functions(appwriteClient);

  constructor(private http: HttpClient) {}

  getContext(): Observable<AssistantContext> {
    return this.http.get<AssistantContext>(`${environment.backendHost}/assistant/context`);
  }

  getConfig(): Observable<AssistantConfig> {
    return this.http.get<AssistantConfig>(`${environment.backendHost}/assistant/config`);
  }

  chat(
    messages: AssistantMessage[],
    context: AssistantContext | null,
    options: AssistantChatOptions
  ): Observable<string> {
    const functionId = environment.appwriteAssistantFunctionId;
    if (!functionId) {
      return throwError(() => new Error('Assistant function is not configured. Set appwriteAssistantFunctionId in environment.'));
    }

    const body = JSON.stringify({
      messages,
      context,
      provider: options.provider,
      model: options.model,
    });

    return from(
      this.functions.createExecution(
        functionId,
        body,
        false,
        '/',
        ExecutionMethod.POST
      )
    ).pipe(
      switchMap((execution) => from(this.waitForExecution(functionId, execution))),
      switchMap((execution) => {
        if (execution.status === 'failed') {
          return throwError(() => new Error(execution.errors || 'Function execution failed'));
        }
        const statusCode = execution.responseStatusCode ?? 0;
        const raw = execution.responseBody || '{}';
        let parsed: { reply?: string; error?: string };
        try {
          parsed = JSON.parse(raw);
        } catch {
          return throwError(() => new Error('Invalid response from assistant'));
        }
        if (statusCode >= 400 || parsed.error) {
          return throwError(() => new Error(parsed.error || `Assistant error (${statusCode})`));
        }
        if (!parsed.reply) {
          return throwError(() => new Error('Assistant returned an empty reply'));
        }
        return from([parsed.reply]);
      })
    );
  }

  private async waitForExecution(functionId: string, execution: { $id: string; status: string }): Promise<{
    $id: string;
    status: string;
    responseStatusCode?: number;
    responseBody?: string;
    errors?: string;
  }> {
    const terminal = new Set(['completed', 'failed']);
    let current = execution;
    let attempts = 0;
    while (!terminal.has(current.status) && attempts < 40) {
      await new Promise((r) => setTimeout(r, 500));
      current = await this.functions.getExecution({ functionId, executionId: current.$id });
      attempts += 1;
    }
    return current;
  }
}
