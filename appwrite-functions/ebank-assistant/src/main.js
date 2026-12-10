const catalog = require('./catalog.json');

const MAX_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOTAL_CHARS = 12000;

const PROVIDER_RUNTIME = {
  openai: {
    apiKeyEnv: 'OPENAI_API_KEY',
    baseUrlEnv: 'OPENAI_BASE_URL',
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
  xai: {
    apiKeyEnv: 'XAI_API_KEY',
    baseUrlEnv: 'XAI_BASE_URL',
    defaultBaseUrl: 'https://api.x.ai/v1',
  },
};

function json(res, statusCode, body) {
  return res.json(body, statusCode);
}

function parseBody(req) {
  if (!req.body) {
    return null;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

function parseEnabledProviders() {
  const raw = process.env.ASSISTANT_ENABLED_PROVIDERS;
  if (!raw || !String(raw).trim()) {
    return null;
  }
  return new Set(
    String(raw)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

function findProviderInCatalog(providerId) {
  return catalog.providers.find((p) => p.id === providerId);
}

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return 'messages must be a non-empty array';
  }
  if (messages.length > MAX_MESSAGES) {
    return `messages exceeds limit of ${MAX_MESSAGES}`;
  }
  let total = 0;
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) {
      return 'each message needs role user or assistant';
    }
    if (typeof m.content !== 'string' || !m.content.trim()) {
      return 'each message needs non-empty content';
    }
    if (m.content.length > MAX_MESSAGE_CHARS) {
      return `message exceeds ${MAX_MESSAGE_CHARS} characters`;
    }
    total += m.content.length;
  }
  if (total > MAX_TOTAL_CHARS) {
    return `conversation exceeds ${MAX_TOTAL_CHARS} characters`;
  }
  return null;
}

function resolveProviderAndModel(body) {
  const enabledSet = parseEnabledProviders();
  const defaultProvider =
    process.env.ASSISTANT_DEFAULT_PROVIDER ||
    process.env.OPENAI_MODEL_DEFAULT_PROVIDER ||
    'openai';
  const providerId =
    typeof body.provider === 'string' && body.provider.trim()
      ? body.provider.trim()
      : defaultProvider;

  if (enabledSet && !enabledSet.has(providerId)) {
    return { error: `provider "${providerId}" is not enabled` };
  }

  const providerEntry = findProviderInCatalog(providerId);
  if (!providerEntry) {
    return { error: `unknown provider "${providerId}"` };
  }

  const modelIds = new Set(providerEntry.models.map((m) => m.id));
  let modelId = typeof body.model === 'string' && body.model.trim() ? body.model.trim() : null;
  if (!modelId) {
    modelId =
      providerEntry.defaultModel ||
      (process.env.OPENAI_MODEL && providerId === 'openai' ? process.env.OPENAI_MODEL : null);
  }
  if (!modelId) {
    return { error: `no model specified for provider "${providerId}"` };
  }
  if (!modelIds.has(modelId)) {
    return { error: `unknown model "${modelId}" for provider "${providerId}"` };
  }

  const runtime = PROVIDER_RUNTIME[providerId];
  if (!runtime) {
    return { error: `provider "${providerId}" is not configured in the function` };
  }

  return { providerId, modelId, runtime };
}

function buildSystemPrompt(context) {
  const ctxJson = context ? JSON.stringify(context) : '{}';
  return `You are the E-Bank admin assistant. Help administrators use the digital banking admin app: customers, accounts, debit, credit, transfers, and transaction history.

Rules:
- Use only the read-only CONTEXT JSON for numeric facts about the bank. If CONTEXT is missing a detail, say you do not have it and point the user to the right screen (Accounts, Customers, Transactions, Dashboard).
- Never reveal or guess passwords or credentials.
- You cannot execute banking operations; only explain how to do them in the UI.
- Keep answers concise and actionable.

CONTEXT JSON:
${ctxJson}`;
}

async function chatCompletions({ baseUrl, apiKey, model, messages, context, log, providerId }) {
  const payload = {
    model,
    messages: [{ role: 'system', content: buildSystemPrompt(context) }, ...messages],
    temperature: 0.4,
  };

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    log(`${providerId} LLM error`, JSON.stringify(data));
    throw new Error(data.error?.message || `LLM request failed (${response.status})`);
  }

  const reply = data.choices?.[0]?.message?.content;
  if (!reply) {
    throw new Error('Empty response from LLM');
  }
  return reply.trim();
}

async function runAssistant({ providerId, modelId, runtime, messages, context, log }) {
  const apiKey = process.env[runtime.apiKeyEnv];
  if (!apiKey) {
    throw new Error(`${runtime.apiKeyEnv} is not configured on the function`);
  }
  const baseUrl = (process.env[runtime.baseUrlEnv] || runtime.defaultBaseUrl).replace(/\/$/, '');
  return chatCompletions({
    baseUrl,
    apiKey,
    model: modelId,
    messages,
    context,
    log,
    providerId,
  });
}

module.exports = async ({ req, res, log, error }) => {
  if (req.method && req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const body = parseBody(req);
  if (!body) {
    return json(res, 400, { error: 'Invalid JSON body' });
  }

  const validationError = validateMessages(body.messages);
  if (validationError) {
    return json(res, 400, { error: validationError });
  }

  const resolved = resolveProviderAndModel(body);
  if (resolved.error) {
    return json(res, 400, { error: resolved.error });
  }

  try {
    const reply = await runAssistant({
      providerId: resolved.providerId,
      modelId: resolved.modelId,
      runtime: resolved.runtime,
      messages: body.messages,
      context: body.context || null,
      log,
    });
    return json(res, 200, { reply, provider: resolved.providerId, model: resolved.modelId });
  } catch (e) {
    error(e.message || String(e));
    return json(res, 500, { error: e.message || 'Assistant failed' });
  }
};