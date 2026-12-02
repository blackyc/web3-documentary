import gsap from "gsap";
import { useEffect, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * GSAP bridge for Remotion.
 *
 * Remotion owns the timeline: GSAP never plays on its own, it is only seeked
 * to `frame / fps`. That keeps renders deterministic across concurrency.
 *
 * Usage:
 *   const tl = useGsapTimeline((t) => {
 *     t.to(ref.current, { opacity: 1, duration: 1 });
 *   });
 */
export const useGsapTimeline = (
  build: (timeline: gsap.core.Timeline) => void,
  deps: React.DependencyList = [],
): gsap.core.Timeline => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(() => {
    const instance = gsap.timeline({ paused: true });
    build(instance);
    return instance;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    timeline.seek(frame / fps);
  }, [frame, fps, timeline]);

  useEffect(() => {
    return () => {
      timeline.kill();
    };
  }, [timeline]);

  return timeline;
};
