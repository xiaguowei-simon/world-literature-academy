import type { ReaderState } from '../types/literature';

const STORAGE_KEY = 'wla_reader_state_v1';

export const DEFAULT_READER_STATE: ReaderState = {
  strictSpoilerGuard: true,
  theme: 'light',
  fontSize: 'md',
  progressByBook: {},
  favorites: [],
  notes: [],
  diary: [],
};

export function loadReaderState(): ReaderState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_READER_STATE;
    const parsed = JSON.parse(raw) as Partial<ReaderState>;
    return {
      strictSpoilerGuard:
        typeof parsed.strictSpoilerGuard === 'boolean' ? parsed.strictSpoilerGuard : true,
      theme:
        parsed.theme === 'dark' || parsed.theme === 'sepia' || parsed.theme === 'light'
          ? parsed.theme
          : 'light',
      fontSize:
        parsed.fontSize === 'sm' || parsed.fontSize === 'lg' || parsed.fontSize === 'md'
          ? parsed.fontSize
          : 'md',
      progressByBook:
        parsed.progressByBook && typeof parsed.progressByBook === 'object'
          ? parsed.progressByBook
          : {},
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
    };
  } catch {
    return DEFAULT_READER_STATE;
  }
}

export function saveReaderState(state: ReaderState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

export function exportReaderStateJSON(state: ReaderState): string {
  return JSON.stringify(
    {
      app: 'World Literature Academy',
      version: 1,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2
  );
}

export function parseImportedReaderState(jsonText: string): ReaderState | null {
  try {
    const parsed = JSON.parse(jsonText) as { state?: Partial<ReaderState> } & Partial<ReaderState>;
    const candidate = parsed.state ?? parsed;
    if (!candidate || typeof candidate !== 'object') return null;
    return {
      strictSpoilerGuard:
        typeof candidate.strictSpoilerGuard === 'boolean' ? candidate.strictSpoilerGuard : true,
      theme:
        candidate.theme === 'dark' || candidate.theme === 'sepia' || candidate.theme === 'light'
          ? candidate.theme
          : 'light',
      fontSize:
        candidate.fontSize === 'sm' || candidate.fontSize === 'lg' || candidate.fontSize === 'md'
          ? candidate.fontSize
          : 'md',
      progressByBook:
        candidate.progressByBook && typeof candidate.progressByBook === 'object'
          ? candidate.progressByBook
          : {},
      favorites: Array.isArray(candidate.favorites) ? candidate.favorites : [],
      notes: Array.isArray(candidate.notes) ? candidate.notes : [],
      diary: Array.isArray(candidate.diary) ? candidate.diary : [],
    };
  } catch {
    return null;
  }
}
