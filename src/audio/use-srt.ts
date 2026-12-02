import { parseSrt, type Caption } from "@remotion/captions";
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";

/**
 * Loads and parses an SRT file from `public/`.
 *
 * The fetch is registered with Remotion's `delayRender()` so rendering waits
 * for the subtitles instead of producing a frame without them.
 */
export const useSrt = (src: string): Caption[] => {
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [handle] = useState(() => delayRender(`Loading subtitles: ${src}`));

  useEffect(() => {
    let cancelled = false;

    fetch(src)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load subtitles (${response.status}): ${src}`);
        }
        return response.text();
      })
      .then((input) => {
        if (cancelled) {
          return;
        }
        setCaptions(parseSrt({ input }).captions);
        continueRender(handle);
      })
      .catch((error: Error) => {
        cancelRender(error);
      });

    return () => {
      cancelled = true;
    };
  }, [src, handle]);

  return captions;
};

/** Active caption for a given time in milliseconds. */
export const captionAt = (captions: Caption[], timeMs: number): Caption | null =>
  captions.find((caption) => timeMs >= caption.startMs && timeMs < caption.endMs) ?? null;
