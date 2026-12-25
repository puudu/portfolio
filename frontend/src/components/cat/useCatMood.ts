import { RefObject, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../desktop/animations";
import { WINDOW_CLOSED_EVENT } from "../desktop/events";

export type Mood = "idle" | "typing" | "happy" | "surprised" | "sleeping";

const SLEEP_AFTER = 30_000;
const TYPING_FOR = 400;
const SURPRISED_FOR = 900;
const PET_FOR = 1_800;

// Centro de la cara dentro del dibujo (de 0 a 1) y recorrido de los ojos.
const FACE = { x: 0.75, y: 0.44 };
const GAZE = { x: 13, y: 9, reach: 250 };

// Humor del gato según lo que pasa en la página. Los ojos se mueven
// directamente en el DOM, sin volver a renderizar.
export const useCatMood = (
  rootRef: RefObject<HTMLElement | null>,
  eyesRef: RefObject<SVGGElement | null>,
  initialMood: Mood
) => {
  const [mood, setMood] = useState<Mood>(initialMood);
  const [visible, setVisible] = useState(true);
  const current = useRef<Mood>(initialMood);
  const petting = useRef(false);
  const moodTimer = useRef<number | undefined>(undefined);

  const change = (next: Mood, duration?: number) => {
    window.clearTimeout(moodTimer.current);
    current.current = next;
    setMood(next);
    if (duration) {
      moodTimer.current = window.setTimeout(
        () => change(petting.current ? "happy" : "idle"),
        duration
      );
    }
  };
  const changeRef = useRef(change);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef]);

  useEffect(() => {
    if (!visible) return;
    const set = changeRef.current;
    let sleepTimer: number | undefined;
    let frame = 0;

    if (current.current === "surprised") set("surprised", SURPRISED_FOR);

    // Cualquier actividad retrasa el sueño; si ya dormía, se despierta.
    const wake = () => {
      window.clearTimeout(sleepTimer);
      if (!prefersReducedMotion()) {
        sleepTimer = window.setTimeout(() => {
          if (!petting.current) set("sleeping");
        }, SLEEP_AFTER);
      }
      if (current.current !== "sleeping") return false;
      set("surprised", SURPRISED_FOR);
      return true;
    };

    const look = (event: PointerEvent) => {
      wake();
      if (prefersReducedMotion()) return;
      const { clientX, clientY } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = rootRef.current?.getBoundingClientRect();
        if (!rect || !eyesRef.current) return;
        const x = clientX - (rect.left + rect.width * FACE.x);
        const y = clientY - (rect.top + rect.height * FACE.y);
        const distance = Math.hypot(x, y) || 1;
        const strength = Math.min(1, distance / GAZE.reach) / distance;
        eyesRef.current.style.transform = `translate(${
          x * strength * GAZE.x
        }px, ${y * strength * GAZE.y}px)`;
      });
    };

    const type = () => {
      if (wake() || prefersReducedMotion()) return;
      if (current.current === "idle" || current.current === "typing") {
        set("typing", TYPING_FOR);
      }
    };

    const startle = () => {
      wake();
      set("surprised", SURPRISED_FOR);
    };

    wake();
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    window.addEventListener("keydown", type);
    window.addEventListener("scroll", type, { passive: true });
    window.addEventListener(WINDOW_CLOSED_EVENT, startle);
    return () => {
      window.clearTimeout(sleepTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
      window.removeEventListener("keydown", type);
      window.removeEventListener("scroll", type);
      window.removeEventListener(WINDOW_CLOSED_EVENT, startle);
    };
  }, [visible, rootRef, eyesRef]);

  useEffect(() => () => window.clearTimeout(moodTimer.current), []);

  return {
    mood,
    visible,
    startPetting: () => {
      petting.current = true;
      change("happy");
    },
    stopPetting: () => {
      petting.current = false;
      change("idle");
    },
    // Con un toque o con el teclado no hay «salir», así que dura un rato.
    pet: () => change("happy", PET_FOR),
  };
};
