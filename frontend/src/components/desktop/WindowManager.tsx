"use client";
import React, {
  createContext,
  ReactNode,
  useContext,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  arriveFrom,
  Cleanup,
  createGhost,
  flyTo,
  growFrom,
  popIn,
  prefersReducedMotion,
  shrinkTo,
  slideFrom,
  turnOff,
} from "./animations";
import { WINDOW_CLOSED_EVENT } from "./events";
import { useTechParam, writeTechParam } from "./filter";
import { plural } from "./text";

export type WindowStatus = "open" | "minimized" | "maximized" | "closed";

// Solo se guardan las ventanas que no están abiertas, en orden de llegada.
type Entry = {
  id: string;
  status: Exclude<WindowStatus, "open">;
  // Hueco que deja la ventana maximizada, para que la página no salte.
  slotHeight: number;
};

type Desktop = {
  entries: Entry[];
  tech: string | null; // Tecnología por la que se filtra
  filterBy: (tech: string | null) => void;
  statusOf: (id: string) => WindowStatus;
  setStatus: (id: string, status: WindowStatus) => void;
  reopen: (ids: string[]) => void;
  registerSlot: (id: string, slot: HTMLElement) => Cleanup;
  taskbarRef: React.RefObject<HTMLDivElement | null>;
};

const DesktopContext = createContext<Desktop | null>(null);

export const useDesktop = () => {
  const desktop = useContext(DesktopContext);
  if (!desktop) throw new Error("useDesktop necesita un WindowManager");
  return desktop;
};

const MESSAGES: Record<WindowStatus, string> = {
  open: "restaurada",
  minimized: "minimizada en la barra de tareas",
  maximized: "maximizada",
  closed: "enviada a la papelera",
};

const isVisible = (slot: HTMLElement) => !slot.hidden;

type Props = {
  techs: string[]; // Tecnologías por las que se puede filtrar
  children: ReactNode;
};

const WindowManager = ({ techs, children }: Props) => {
  const tech = useTechParam(techs);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [message, setMessage] = useState("");
  const slots = useRef(new Map<string, HTMLElement>());
  const running = useRef(new Map<string, Cleanup>());
  const taskbarRef = useRef<HTMLDivElement>(null);

  const statusOf = (id: string): WindowStatus =>
    entries.find((entry) => entry.id === id)?.status ?? "open";

  const registerSlot = (id: string, slot: HTMLElement) => {
    slots.current.set(id, slot);
    return () => {
      slots.current.delete(id);
    };
  };

  const animate = (id: string, start: () => Cleanup) => {
    running.current.get(id)?.();
    running.current.set(id, start());
  };

  // Aplica el cambio y desliza las ventanas que se hayan movido por él.
  const commit = (apply: () => void, text: string, changed: string[]) => {
    const positions = new Map<string, { x: number; y: number }>();
    const locate = (slot: HTMLElement) => {
      const rect = slot.getBoundingClientRect();
      return { x: rect.left + scrollX, y: rect.top + scrollY };
    };
    slots.current.forEach((slot, id) => {
      if (isVisible(slot)) positions.set(id, locate(slot));
    });
    running.current.forEach((stop) => stop());
    running.current.clear();

    flushSync(() => {
      apply();
      setMessage(text);
    });
    if (prefersReducedMotion()) return;

    // Primero se mide todo y después se anima, para no forzar más cálculos.
    const moves: [string, HTMLElement, number, number][] = [];
    const arrivals: [string, HTMLElement][] = [];
    slots.current.forEach((slot, id) => {
      const before = positions.get(id);
      if (!isVisible(slot) || changed.includes(id)) return;
      if (!before) {
        arrivals.push([id, slot]);
        return;
      }
      const after = locate(slot);
      const x = before.x - after.x;
      const y = before.y - after.y;
      if (Math.abs(x) > 1 || Math.abs(y) > 1) moves.push([id, slot, x, y]);
    });
    for (const [id, slot, x, y] of moves) {
      animate(id, () => slideFrom(slot, x, y));
    }
    for (const [id, slot] of arrivals) animate(id, () => popIn(slot));
  };

  const taskButton = (id: string) =>
    Array.from(
      taskbarRef.current?.querySelectorAll<HTMLElement>("[data-task]") ?? []
    ).find((button) => button.dataset.task === id);

  const reveal = (slot: HTMLElement) => {
    const rect = slot.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) {
      slot.scrollIntoView({
        block: rect.height < innerHeight ? "center" : "start",
      });
    }
  };

  const focusWindow = (slot: HTMLElement) =>
    slot.querySelector("button")?.focus({ preventScroll: true });

  const setStatus = (id: string, status: WindowStatus) => {
    const slot = slots.current.get(id);
    const element = slot?.firstElementChild as HTMLElement | null | undefined;
    const previous = statusOf(id);
    if (!slot || !element || previous === status) return;

    const from = (
      previous === "minimized" ? taskButton(id) : element
    )?.getBoundingClientRect();
    const reduced = prefersReducedMotion();
    const leaves = status === "minimized" || status === "closed";
    const ghost =
      !reduced && from && (leaves || previous === "maximized")
        ? createGhost(element, from)
        : null;

    const rest = entries.filter((entry) => entry.id !== id);
    const next =
      status === "open"
        ? rest
        : [...rest, { id, status, slotHeight: slot.offsetHeight }];
    commit(
      () => setEntries(next),
      `${id}: ${MESSAGES[status]}`,
      [id]
    );

    if (status === "minimized") {
      const button = taskButton(id);
      button?.focus({ preventScroll: true });
      button?.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (ghost && from && button) {
        animate(id, () => flyTo(ghost, from, button.getBoundingClientRect()));
      }
    } else if (status === "closed") {
      window.dispatchEvent(new Event(WINDOW_CLOSED_EVENT));
      taskbarRef.current
        ?.querySelector<HTMLElement>("[data-trash]")
        ?.focus({ preventScroll: true });
      if (ghost) animate(id, () => turnOff(ghost));
    } else if (status === "maximized") {
      if (!reduced && from) animate(id, () => growFrom(element, from));
    } else if (previous === "maximized") {
      if (ghost && from) animate(id, () => shrinkTo(ghost, element, from));
    } else {
      reveal(slot);
      focusWindow(slot);
      if (!reduced) {
        animate(id, () =>
          previous === "minimized" && from
            ? arriveFrom(element, from)
            : popIn(element)
        );
      }
    }
  };

  const reopen = (ids: string[]) => {
    commit(
      () => setEntries(entries.filter((entry) => !ids.includes(entry.id))),
      ids.length === 1
        ? `${ids[0]}: ${MESSAGES.open}`
        : `${plural(ids.length, "ventana")} restauradas`,
      ids
    );
    // En el orden de la página, no en el que se cerraron.
    const reopened = Array.from(slots.current)
      .filter(([id, slot]) => ids.includes(id) && isVisible(slot))
      .sort(([, a], [, b]) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      );
    if (reopened.length === 0) return;
    reveal(reopened[0][1]);
    focusWindow(reopened[0][1]);
    if (prefersReducedMotion()) return;
    for (const [id, slot] of reopened) {
      animate(id, () => popIn(slot.firstElementChild as HTMLElement));
    }
  };

  const filterBy = (next: string | null) => {
    const projects = document.getElementById("targetProjects");
    // Al quitarlo desde la propia tecnología, la página se queda donde está.
    const fromProjects = projects?.contains(document.activeElement);
    commit(
      () => {
        setEntries(entries.filter((entry) => entry.status !== "maximized"));
        writeTechParam(next);
      },
      next ? `Proyectos filtrados por ${next}` : "Filtro quitado",
      []
    );
    if (!projects || (!next && !fromProjects)) return;
    (
      projects.querySelector<HTMLElement>("[data-clear-filter]") ?? projects
    ).focus({ preventScroll: true });
    projects.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <DesktopContext.Provider
      value={{
        entries,
        tech,
        filterBy,
        statusOf,
        setStatus,
        reopen,
        registerSlot,
        taskbarRef,
      }}
    >
      {children}
      <p role="status" className="sr-only">
        {message}
      </p>
    </DesktopContext.Provider>
  );
};

export default WindowManager;
