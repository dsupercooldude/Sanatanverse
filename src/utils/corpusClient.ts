import { ChapterChunkPayload } from '../types/scripture';
import { buildChapterChunkPayload } from '../data/corpusMetadata';

const MEMORY_CHAPTER_CACHE = new Map<string, ChapterChunkPayload>();
const LOCAL_CHAPTER_CACHE_KEY = 'arsa_chapter_cache_v1';

function cacheKey(scriptureId: string, chapterId: string): string {
  return `${scriptureId}::${chapterId || 'default'}`;
}

function readLocalCache(key: string): ChapterChunkPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_CHAPTER_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, ChapterChunkPayload>;
    return map[key] ?? null;
  } catch {
    return null;
  }
}

function writeLocalCache(key: string, payload: ChapterChunkPayload): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(LOCAL_CHAPTER_CACHE_KEY);
    const map: Record<string, ChapterChunkPayload> = raw ? JSON.parse(raw) : {};
    const keys = Object.keys(map);
    if (keys.length > 24) {
      delete map[keys[0]];
    }
    map[key] = payload;
    window.localStorage.setItem(LOCAL_CHAPTER_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota limits
  }
}

export interface LoadedChapterResult {
  payload: ChapterChunkPayload | null;
  source: 'memory' | 'localStorage' | 'network' | 'local-fallback';
}

export async function loadChapterChunk(
  scriptureId: string,
  chapterId: string
): Promise<LoadedChapterResult> {
  const key = cacheKey(scriptureId, chapterId);

  const memHit = MEMORY_CHAPTER_CACHE.get(key);
  if (memHit) {
    return { payload: memHit, source: 'memory' };
  }

  const storageHit = readLocalCache(key);
  if (storageHit) {
    MEMORY_CHAPTER_CACHE.set(key, storageHit);
    return { payload: storageHit, source: 'localStorage' };
  }

  try {
    const targetChapter = chapterId || 'default';
    const res = await fetch(
      `/api/corpus/${encodeURIComponent(scriptureId)}/${encodeURIComponent(targetChapter)}`
    );
    if (res.ok) {
      const payload = (await res.json()) as ChapterChunkPayload;
      if (payload && Array.isArray(payload.verses)) {
        MEMORY_CHAPTER_CACHE.set(key, payload);
        writeLocalCache(key, payload);
        return { payload, source: 'network' };
      }
    }
  } catch {
    // fallback gracefully below when running offline or in static tests
  }

  const localBuilt = buildChapterChunkPayload(scriptureId, chapterId);
  if (localBuilt) {
    MEMORY_CHAPTER_CACHE.set(key, localBuilt);
    writeLocalCache(key, localBuilt);
    return { payload: localBuilt, source: 'local-fallback' };
  }

  return { payload: null, source: 'local-fallback' };
}
