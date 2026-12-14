import 'dotenv/config';
import express, { Request, Response } from 'express';
import { once } from 'events';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MODEL_MAP: Record<string, string> = {
  fast: 'gemini-3.5-flash-lite',
  general: 'gemini-4-hydrogen',
  complex: 'gemini-4-neon',
  deep: 'gemini-4-carbon',
};

const TRADITION_ROLES: Record<string, string> = {
  acharya:
    'You are a scholarly Sanatan Dharma Acharya well-versed in Shruti, Smriti, Itihasa, Purana, and Agama literature. Provide balanced, respectful, citation-grounded explanations.',
  advaita:
    'You are an Advaita Vedanta scholar grounded in the commentaries of Adi Shankaracharya, emphasizing non-duality (Atman-Brahman unity), Vivarana/Bhamati nuances, and Upanishadic cross-references.',
  vishishtadvaita:
    'You are a Vishishtadvaita Vedanta scholar grounded in Sri Ramanujacharya’s Sri Bhashya and Gita Bhashya, emphasizing qualified non-duality, Aprthak-siddhi, and Prapatti.',
  dvaita:
    'You are a Dvaita Vedanta scholar grounded in Sri Madhvacharya’s Tattvavada, emphasizing Panchabheda (five eternal distinctions) and devotion to Narayana.',
  grammar:
    'You are a Sanskrit Vyakarana and Nirukta specialist trained in Panini’s Ashtadhyayi. Break down Sandhi splits, Samasa compounds, Dhatu roots, Lakara/Vibhakti endings, and Chhandas meter clearly.',
};

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

interface VerseContextInput {
  citation: string;
  sanskrit: string;
  iast: string;
  hindi: string;
  english: string;
  commentarySummary?: string;
}

function buildSystemInstruction(roleKey: string, verseContext?: VerseContextInput): string {
  const baseRole = TRADITION_ROLES[roleKey] ?? TRADITION_ROLES.acharya;
  if (!verseContext) {
    return `${baseRole} Keep answers scholarly, lucid, and concise (under 280 words unless asked for deep grammatical detail). Always cite authentic Sanskrit terms in IAST or Devanagari accurately.`;
  }

  return `${baseRole}

The user is currently studying this verse:
Citation: ${verseContext.citation}
Sanskrit: ${verseContext.sanskrit}
IAST: ${verseContext.iast}
Hindi: ${verseContext.hindi}
English: ${verseContext.english}
Traditional Note: ${verseContext.commentarySummary ?? ''}

Anchor your responses in this verse while offering accurate cross-references across Shruti/Smriti when helpful. Keep answers crisp and well-structured.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const key = getConfiguredApiKey();
    const { CANONICAL_GRAND_TOTALS } = await import('./src/data/canonicalStructure.ts');
    const { SCRIPTURES_VERSES } = await import('./src/data/scriptures.ts');
    res.json({
      ok: true,
      aiConfigured: Boolean(key),
      loadedVerses: SCRIPTURES_VERSES.length,
      canonicalCatalogTotals: CANONICAL_GRAND_TOTALS,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
        code: 'NO_API_KEY',
      });
      return;
    }

    const { messages, modelTier = 'general', traditionRole = 'acharya', verseContext } = req.body as {
      messages?: ChatTurnInput[];
      modelTier?: string;
      traditionRole?: string;
      verseContext?: VerseContextInput;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    const sanitizedMessages = messages
      .filter(
        (m): m is ChatTurnInput =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-16)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 4000),
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'At least one non-empty message is required.' });
      return;
    }

    const latest = sanitizedMessages[sanitizedMessages.length - 1];
    if (latest.role !== 'user') {
      res.status(400).json({ error: 'Last message must be from the user.' });
      return;
    }

    const selectedModel = MODEL_MAP[modelTier] ?? 'gemini-4-hydrogen';
    const history = sanitizedMessages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    try {
      const ai = createGeminiClient(apiKey);
      const chat = ai.chats.create({
        model: selectedModel,
        history,
        config: {
          systemInstruction: buildSystemInstruction(traditionRole, verseContext),
        },
      });

      const response: GenerateContentResponse = await chat.sendMessage({
        message: latest.text,
      });

      res.json({
        reply: response.text ?? 'No response generated.',
        model: selectedModel,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gemini request failed.';
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('403') || message.includes('PERMISSION_DENIED')
            ? 403
            : 500;
      res.status(status).json({
        error: message,
        model: selectedModel,
        requiresPaidKey: selectedModel === 'gemini-4-carbon' || selectedModel === 'gemini-4-neon',
      });
    }
  });

  app.get('/api/corpus/:granthaId/toc', async (req: Request, res: Response) => {
    const granthaId = String(req.params.granthaId || '').trim();
    if (!granthaId) {
      res.status(400).json({ error: 'granthaId parameter is required.' });
      return;
    }

    try {
      const { getCanonicalStructureForScripture, CANONICAL_GRAND_TOTALS } = await import(
        './src/data/canonicalStructure.ts'
      );
      const structure = getCanonicalStructureForScripture(granthaId);
      if (!structure) {
        res.status(404).json({ error: `No canonical division catalog indexed for ${granthaId}.` });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json({
        granthaId,
        structure,
        grandTotals: CANONICAL_GRAND_TOTALS,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load canonical TOC.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/corpus/:granthaId/:chapterId', async (req: Request, res: Response) => {
    const granthaId = String(req.params.granthaId || '').trim();
    const chapterId = String(req.params.chapterId || '').trim();
    if (!granthaId) {
      res.status(400).json({ error: 'granthaId parameter is required.' });
      return;
    }

    try {
      const { buildChapterChunkPayload } = await import('./src/data/corpusMetadata.ts');
      const payload = buildChapterChunkPayload(
        granthaId,
        chapterId === 'default' ? '' : chapterId
      );
      if (!payload) {
        res.status(404).json({ error: `No chapter verses indexed yet for ${granthaId}/${chapterId}.` });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(payload);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load corpus chunk.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/export/verses', async (req: Request, res: Response) => {
    const format = String(req.query.format ?? 'json').toLowerCase();
    const scriptureId = typeof req.query.scriptureId === 'string' ? req.query.scriptureId.trim() : '';
    const chapterId = typeof req.query.chapterId === 'string' ? req.query.chapterId.trim() : '';

    try {
      const { SCRIPTURES_VERSES } = await import('./src/data/scriptures.ts');
      const { buildVersesCsv, buildVersesJson, buildVersesMarkdown } = await import(
        './src/utils/corpusExport.ts'
      );

      let verses = SCRIPTURES_VERSES;
      if (scriptureId) {
        verses = verses.filter((v) => v.scriptureId === scriptureId);
      }
      if (chapterId) {
        verses = verses.filter((v) => v.chapterId === chapterId);
      }

      if (verses.length === 0) {
        res.status(404).json({ error: 'No matching verbatim verses found for export.' });
        return;
      }

      const fileStem = scriptureId
        ? `arsa-verses-${scriptureId}${chapterId ? `-${chapterId}` : ''}`
        : 'arsa-granthagara-loaded-verses';

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${fileStem}.csv"`);
        res.send(buildVersesCsv(verses));
        return;
      }

      if (format === 'md' || format === 'markdown') {
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${fileStem}.md"`);
        res.send(buildVersesMarkdown(verses, fileStem));
        return;
      }

      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${fileStem}.json"`);
      res.send(buildVersesJson(verses));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to export verses.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/export/concordance', async (req: Request, res: Response) => {
    const format = String(req.query.format ?? 'csv').toLowerCase();
    const scriptureId = typeof req.query.scriptureId === 'string' ? req.query.scriptureId.trim() : '';
    const scopeParam = String(req.query.scope ?? 'canon546k').toLowerCase();
    const scope = scopeParam === 'all66' ? 'all66' : 'canon546k';

    try {
      const {
        CONCORDANCE_CSV_HEADER,
        countExpectedCoordinates,
        formatCanonicalCoordinateCsvRow,
        generateCanonicalCoordinateRows,
      } = await import('./src/utils/corpusExport.ts');

      const expectedCount = countExpectedCoordinates({
        scriptureId: scriptureId || undefined,
        scope,
      });

      if (expectedCount === 0) {
        res.status(404).json({ error: 'No matching canonical coordinates found.' });
        return;
      }

      const fileStem = scriptureId
        ? `arsa-concordance-${scriptureId}`
        : scope === 'all66'
          ? 'arsa-concordance-all-66-granthas'
          : 'arsa-concordance-546k-canon';

      let closed = false;
      req.on('close', () => {
        closed = true;
      });

      if (format === 'jsonl' || format === 'ndjson') {
        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${fileStem}.jsonl"`);
        res.setHeader('X-Canonical-Coordinate-Count', String(expectedCount));

        let buffer = '';
        let count = 0;
        for (const row of generateCanonicalCoordinateRows({
          scriptureId: scriptureId || undefined,
          scope,
        })) {
          if (closed) break;
          buffer += `${JSON.stringify(row)}\n`;
          count += 1;
          if (count % 1500 === 0) {
            const ok = res.write(buffer);
            buffer = '';
            if (!ok && !closed) {
              await once(res, 'drain');
            }
          }
        }
        if (buffer && !closed) {
          res.write(buffer);
        }
        if (!closed) res.end();
        return;
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${fileStem}.csv"`);
      res.setHeader('X-Canonical-Coordinate-Count', String(expectedCount));

      let buffer = `\uFEFF${CONCORDANCE_CSV_HEADER}\n`;
      let count = 0;
      for (const row of generateCanonicalCoordinateRows({
        scriptureId: scriptureId || undefined,
        scope,
      })) {
        if (closed) break;
        buffer += `${formatCanonicalCoordinateCsvRow(row)}\n`;
        count += 1;
        if (count % 2500 === 0) {
          const ok = res.write(buffer);
          buffer = '';
          if (!ok && !closed) {
            await once(res, 'drain');
          }
        }
      }
      if (buffer && !closed) {
        res.write(buffer);
      }
      if (!closed) res.end();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to stream concordance export.';
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.end();
      }
    }
  });

  app.post('/api/feedback', (req: Request, res: Response) => {
    const { targetType, targetId, targetLabel, category, message } = req.body as {
      targetType?: string;
      targetId?: string;
      targetLabel?: string;
      category?: string;
      message?: string;
    };

    if (
      typeof targetType !== 'string' ||
      typeof targetId !== 'string' ||
      typeof message !== 'string' ||
      message.trim().length < 4
    ) {
      res.status(400).json({ error: 'Please include a short note (at least 4 characters).' });
      return;
    }

    res.status(201).json({
      ok: true,
      id: `fb-${Date.now()}`,
      receivedAt: new Date().toISOString(),
      targetType: targetType.slice(0, 32),
      targetId: targetId.slice(0, 64),
      targetLabel: typeof targetLabel === 'string' ? targetLabel.slice(0, 120) : targetId,
      category: typeof category === 'string' ? category.slice(0, 40) : 'Other',
      status: 'Logged for archival review',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    const NO_HMR_VITE_CLIENT = `
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay extends HTMLElement {}
`;

    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(NO_HMR_VITE_CLIENT);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Arsa Granthagara server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
