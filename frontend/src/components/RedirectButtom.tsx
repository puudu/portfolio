import Link from "next/link";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";

interface Props {
  title: string;
  url: string;
  icon: IconDefinition;
  className: string;
}

const RedirectButtom = ({ title, url, icon, className }: Props) => {
  return (
    <Link
      href={url}
      className={`hover:shadow-lg motion-safe:hover:-translate-y-1 motion-safe:transition-all duration-100 border-2 border-custom-brown-5 text-custom-brown-5 rounded-md flex justify-center p-1.5 hover:bg-custom-brown-5 hover:text-custom-brown-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-custom-brown-5 ${className}`}
    >
      <FontAwesomeIcon icon={icon} size="lg" widthAuto className="mr-1 my-auto" />
      <p className="text-center text-xl">{title}</p>
    </Link>
  );
};

export default RedirectButtom;
