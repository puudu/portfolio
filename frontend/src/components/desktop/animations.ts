// Animaciones decorativas: el estado ya ha cambiado cuando empiezan, así que
// cancelarlas a medias nunca deja una ventana en un estado incoherente.
export type Cleanup = () => void;

const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const play = (
  element: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  onEnd?: () => void
): Cleanup => {
  const animation = element.animate(keyframes, { easing: EASING, ...options });
  if (onEnd) animation.onfinish = onEnd;
  return () => {
    animation.cancel();
    onEnd?.();
  };
};

const box = (rect: DOMRect): Keyframe => ({
  top: `${rect.top}px`,
  left: `${rect.left}px`,
  width: `${rect.width}px`,
  height: `${rect.height}px`,
});

const towards = (from: DOMRect, to: DOMRect) =>
  `translate(${to.left - from.left}px, ${to.top - from.top}px) ` +
  `scale(${to.width / from.width}, ${to.height / from.height})`;

// Copia inerte de la ventana, para animarla cuando la real ya no está ahí.
export const createGhost = (element: HTMLElement, rect: DOMRect) => {
  const ghost = element.cloneNode(true) as HTMLElement;
  for (const node of [ghost, ...ghost.querySelectorAll("[id]")]) {
    node.removeAttribute("id");
  }
  for (const name of ["role", "aria-modal", "aria-labelledby"]) {
    ghost.removeAttribute(name);
  }
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  ghost.dataset.ghost = "";
  Object.assign(ghost.style, {
    position: "fixed",
    inset: "auto",
    ...box(rect),
    margin: "0",
    zIndex: "60",
    overflow: "hidden",
    pointerEvents: "none",
    transformOrigin: "top left",
  });
  return ghost;
};

const playGhost = (
  ghost: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
) => {
  document.body.append(ghost);
  return play(ghost, keyframes, { fill: "forwards", ...options }, () =>
    ghost.remove()
  );
};

export const flyTo = (ghost: HTMLElement, from: DOMRect, to: DOMRect) =>
  playGhost(
    ghost,
    [
      { transform: "none", opacity: 1 },
      { transform: towards(from, to), opacity: 0.3 },
    ],
    { duration: 320 }
  );

export const turnOff = (ghost: HTMLElement) => {
  ghost.style.transformOrigin = "center";
  return playGhost(
    ghost,
    [
      { transform: "scale(1, 1)", filter: "brightness(1)" },
      { transform: "scale(1, 0.01)", filter: "brightness(2)", offset: 0.55 },
      { transform: "scale(0, 0.01)", filter: "brightness(3)" },
    ],
    { duration: 350, easing: "ease-in" }
  );
};

export const growFrom = (element: HTMLElement, from: DOMRect) =>
  play(element, [box(from), box(element.getBoundingClientRect())], {
    duration: 300,
  });

export const shrinkTo = (
  ghost: HTMLElement,
  element: HTMLElement,
  from: DOMRect
): Cleanup => {
  const options = { duration: 300 };
  const stopGhost = playGhost(
    ghost,
    [box(from), box(element.getBoundingClientRect())],
    options
  );
  const stopReal = play(element, [{ opacity: 0 }, { opacity: 0 }], options);
  return () => {
    stopGhost();
    stopReal();
  };
};

export const arriveFrom = (element: HTMLElement, from: DOMRect) =>
  play(
    element,
    [
      {
        transformOrigin: "top left",
        transform: towards(element.getBoundingClientRect(), from),
        opacity: 0.3,
      },
      { transformOrigin: "top left", transform: "none", opacity: 1 },
    ],
    { duration: 320 }
  );

export const slideFrom = (element: HTMLElement, x: number, y: number) =>
  play(
    element,
    [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
    { duration: 320 }
  );

export const popIn = (element: HTMLElement) =>
  play(
    element,
    [
      { transform: "scale(0.9)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 250 }
  );
