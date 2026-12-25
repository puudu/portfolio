"use client";
import {
  faWindowMinimize,
  faWindowRestore,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { faSquare } from "@fortawesome/free-regular-svg-icons";
import React, { ReactNode, useEffect, useEffectEvent, useId, useRef } from "react";
import { useDesktop } from "./desktop/WindowManager";
import WindowTopButton from "./WindowTopButton";

type Props = {
  title: string; // Identifica a la ventana en el escritorio: debe ser único
  className?: string;
  tags?: string[]; // Tecnologías por las que se puede filtrar
  children: ReactNode; // ReactNode permite cualquier contenido React válido
};

const Window = ({ title, className = "", tags, children }: Props) => {
  const { entries, tech, statusOf, setStatus, registerSlot } = useDesktop();
  const slotRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const status = statusOf(title);
  const maximized = status === "maximized";
  const slotHeight = entries.find((entry) => entry.id === title)?.slotHeight;

  const filteredOut = tech !== null && tags !== undefined && !tags.includes(tech);

  const register = useEffectEvent(registerSlot);
  useEffect(() => {
    if (slotRef.current) return register(title, slotRef.current);
  }, [title]);

  const restore = useEffectEvent(() => setStatus(title, "open"));
  useEffect(() => {
    if (!maximized) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        restore();
        return;
      }
      if (event.key !== "Tab" || !windowRef.current) return;

      // Mantiene el foco dentro mientras la ventana tapa la página.
      const items = Array.from(
        windowRef.current.querySelectorAll<HTMLElement>("a[href], button")
      );
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = windowRef.current.contains(active);
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [maximized]);

  // Un enlace a otra sección debe dejar ver la página.
  const onContentClick = (event: React.MouseEvent) => {
    if (maximized && (event.target as Element).closest('a[href^="#"]')) {
      setStatus(title, "open");
    }
  };

  return (
    <div
      ref={slotRef}
      hidden={status === "minimized" || status === "closed" || filteredOut}
      className="h-full min-w-0"
      style={maximized ? { height: slotHeight } : undefined}
    >
      <div
        ref={windowRef}
        role={maximized ? "dialog" : "group"}
        aria-modal={maximized || undefined}
        aria-labelledby={titleId}
        className={`flex flex-col border-3 border-custom-brown-4 rounded-lg bg-custom-brown-1 ${
          maximized ? "fixed inset-0 z-50" : "h-full"
        }`}
      >
        <div className="bg-custom-brown-2 border-custom-brown-4 rounded-t-md border-b-3">
          <div className="flex justify-between">
            <h1 id={titleId} className="ml-2 my-auto text-2xl min-w-0">
              {title}
            </h1>
            <div className="py-2 flex justify-end shrink-0">
              <WindowTopButton
                icon={faWindowMinimize}
                label={`Minimizar ${title}`}
                onClick={() => setStatus(title, "minimized")}
              />
              <WindowTopButton
                icon={maximized ? faWindowRestore : faSquare}
                label={`${maximized ? "Restaurar" : "Maximizar"} ${title}`}
                onClick={() => setStatus(title, maximized ? "open" : "maximized")}
              />
              <WindowTopButton
                icon={faXmark}
                label={`Cerrar ${title}`}
                onClick={() => setStatus(title, "closed")}
              />
            </div>
          </div>
        </div>
        <div
          onClick={onContentClick}
          className={`grow flex flex-col ${
            maximized ? "min-h-0 overflow-auto" : ""
          }`}
        >
          <div
            className={`grow ${maximized ? "w-full max-w-5xl mx-auto" : ""} ${className}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Window;
