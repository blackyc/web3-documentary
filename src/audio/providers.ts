import { registerTtsProvider, type TtsProvider } from "./tts";

/**
 * Provider registration point.
 *
 * Nothing is registered by default: voiceover generation is an explicit,
 * local choice. Add a provider here and it becomes available to the render
 * pipeline; no scene needs to change.
 *
 * Example (local, free):
 *   registerTtsProvider({
 *     id: "windows-sapi",
 *     label: "Windows SAPI",
 *     offline: true,
 *     synthesize: async ({ text, outFile }) => { ... },
 *   });
 */
export const installTtsProviders = (providers: TtsProvider[] = []): void => {
  providers.forEach(registerTtsProvider);
};

installTtsProviders();
