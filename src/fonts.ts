import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Fonts are bundled locally so renders never depend on a network request.
 * Files live in `assets/fonts` and are served through `public/fonts`.
 *
 * Latin/numbers: Inter (tight, technical). CJK: Noto Sans SC (OFL) so the
 * Chinese narration and titles render identically on any machine.
 */
let loading: Promise<void> | null = null;

export const loadProjectFonts = (): Promise<void> => {
  if (loading) {
    return loading;
  }

  loading = Promise.all([
    loadFont({
      family: "Inter",
      url: staticFile("fonts/inter-latin-400-normal.woff2"),
      weight: "400",
    }),
    loadFont({
      family: "Inter",
      url: staticFile("fonts/inter-latin-500-normal.woff2"),
      weight: "500",
    }),
    loadFont({
      family: "Inter",
      url: staticFile("fonts/inter-latin-700-normal.woff2"),
      weight: "700",
    }),
    loadFont({
      family: "Inter",
      url: staticFile("fonts/inter-latin-800-normal.woff2"),
      weight: "800",
    }),
    loadFont({
      family: "JetBrains Mono",
      url: staticFile("fonts/jetbrains-mono-latin-400-normal.woff2"),
      weight: "400",
    }),
    loadFont({
      family: "JetBrains Mono",
      url: staticFile("fonts/jetbrains-mono-latin-600-normal.woff2"),
      weight: "600",
    }),
    loadFont({
      family: "Noto Sans SC",
      url: staticFile("fonts/NotoSansSC-Regular.otf"),
      weight: "400",
    }),
    loadFont({
      family: "Noto Sans SC",
      url: staticFile("fonts/NotoSansSC-Bold.otf"),
      weight: "700",
    }),
  ]).then(() => undefined);

  return loading;
};

loadProjectFonts();
