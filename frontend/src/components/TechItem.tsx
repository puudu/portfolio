"use client";
import Image from "next/image";
import React from "react";
import { plural } from "./desktop/text";
import { useDesktop } from "./desktop/WindowManager";

interface Props {
  name: string;
  imgUrl: string;
  imgAlt: string;
  projectCount: number;
}

const TechItem = ({ name, imgUrl, imgAlt, projectCount }: Props) => {
  const { tech, filterBy } = useDesktop();
  const active = tech === name;
  const box = "flex justify-center rounded-md p-2 w-full";
  const content = (
    <>
      <Image
        className="my-auto w-14 h-14 shrink-0 object-contain bg-custom-brown-1 rounded-md p-1.5"
        src={imgUrl}
        width={56}
        height={56}
        alt={projectCount > 0 ? "" : imgAlt}
      />
      <h3 className="mx-auto text-2xl my-auto">{name}</h3>
    </>
  );

  // Sin proyectos que mostrar, no hay nada que filtrar.
  if (projectCount === 0) {
    return (
      <div className={`${box} bg-custom-brown-4 text-custom-brown-1`}>
        {content}
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${name}: ver ${plural(projectCount, "proyecto")}`}
      title={`Ver ${plural(projectCount, "proyecto")}`}
      onClick={() => filterBy(active ? null : name)}
      className={`${box} cursor-pointer motion-safe:transition-transform hover:bg-custom-brown-5 motion-safe:hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-custom-brown-1 ${
        active
          ? "bg-custom-brown-5 text-custom-brown-1 ring-3 ring-custom-brown-1"
          : "bg-custom-brown-4 text-custom-brown-1"
      }`}
    >
      {content}
    </button>
  );
};

export default TechItem;
