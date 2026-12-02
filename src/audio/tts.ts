/**
 * Provider-agnostic text-to-speech interface.
 *
 * No provider is bundled or paid for. A voiceover can come from any local
 * tool (e.g. Windows SAPI, Piper, Coqui) or a future cloud API — the render
 * pipeline only needs a WAV/MP3 file on disk plus its duration.
 *
 * To plug a provider in:
 *   1. implement `TtsProvider` in a module,
 *   2. call `registerTtsProvider()` from `src/audio/providers.ts`,
 *   3. synthesise into `public/audio/` and reference it from the script.
 */

export type TtsRequest = {
  text: string;
  /** Provider-specific voice id. */
  voice?: string;
  /** 1 = normal speed. */
  rate?: number;
  pitch?: number;
  /** Absolute path or path relative to the project root. */
  outFile: string;
};

export type TtsResult = {
  provider: string;
  audioFile: string;
  durationInSeconds?: number;
};

export type TtsProvider = {
  id: string;
  label: string;
  /** True when the provider runs fully offline. */
  offline: boolean;
  synthesize: (request: TtsRequest) => Promise<TtsResult>;
};

const registry = new Map<string, TtsProvider>();

export const registerTtsProvider = (provider: TtsProvider): void => {
  registry.set(provider.id, provider);
};

export const getTtsProvider = (id: string): TtsProvider => {
  const provider = registry.get(id);
  if (!provider) {
    throw new Error(
      `Unknown TTS provider "${id}". Registered: ${[...registry.keys()].join(", ") || "none"}`,
    );
  }
  return provider;
};

export const listTtsProviders = (): TtsProvider[] => [...registry.values()];
