"use client";
import {
  faWindowMinimize,
  faWindowRestore,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { faSquare } from "@fortawesome/free-regular-svg-icons";
import React, { ReactNode, useEffect, useId, useRef, useState } from "react";
import WindowTopButton from "./WindowTopButton";

type Props = {
  title: string;
  className?: string;
  children: ReactNode; // ReactNode permite cualquier contenido React válido
};

const Window = ({ title, className = "", children }: Props) => {
  const [collapsed, setCollapsed] = useState(false);
  // Alto que ocupaba la ventana antes de maximizarla; null si no lo está.
  // Reserva su hueco para que la página no salte.
  const [reservedHeight, setReservedHeight] = useState<number | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const maximized = reservedHeight !== null;

  useEffect(() => {
    if (!maximized) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setReservedHeight(null);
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

  const toggleCollapsed = () => {
    setReservedHeight(null);
    setCollapsed(!collapsed);
  };

  const toggleMaximized = () => {
    setReservedHeight(maximized ? null : slotRef.current?.offsetHeight ?? 0);
    setCollapsed(false);
  };

  // Un enlace a otra sección debe dejar ver la página.
  const onContentClick = (event: React.MouseEvent) => {
    if ((event.target as Element).closest('a[href^="#"]')) {
      setReservedHeight(null);
    }
  };

  return (
    <div
      ref={slotRef}
      className="h-full min-w-0"
      style={maximized ? { height: reservedHeight } : undefined}
    >
      <div
        ref={windowRef}
        role={maximized ? "dialog" : "group"}
        aria-modal={maximized || undefined}
        aria-labelledby={titleId}
        className={`flex flex-col border-3 border-custom-brown-4 rounded-lg bg-custom-brown-1 ${
          maximized ? "fixed inset-0 z-50" : collapsed ? "" : "h-full"
        }`}
      >
        <div
          className={`bg-custom-brown-2 border-custom-brown-4 ${
            collapsed ? "rounded-md" : "rounded-t-md border-b-3"
          }`}
        >
          <div className="flex justify-between">
            <h1 id={titleId} className="ml-2 my-auto text-2xl min-w-0">
              {title}
            </h1>
            <div className="py-2 flex justify-end shrink-0">
              <WindowTopButton
                icon={faWindowMinimize}
                label={`${collapsed ? "Desplegar" : "Minimizar"} ${title}`}
                onClick={toggleCollapsed}
              />
              <WindowTopButton
                icon={maximized ? faWindowRestore : faSquare}
                label={`${maximized ? "Restaurar" : "Maximizar"} ${title}`}
                onClick={toggleMaximized}
              />
              <WindowTopButton
                icon={faXmark}
                label={`${collapsed ? "Reabrir" : "Cerrar"} ${title}`}
                onClick={toggleCollapsed}
              />
            </div>
          </div>
        </div>
        <div
          hidden={collapsed}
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
