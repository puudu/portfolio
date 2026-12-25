import Image from "next/image";
import React from "react";

interface Props {
  name: string;
  imgUrl: string;
  imgAlt: string;
}

const TechItem = ({ name, imgUrl, imgAlt }: Props) => {
  return (
    <div className="flex justify-center bg-custom-brown-4 text-custom-brown-1 rounded-md p-2 ">
      <Image
        className="my-auto w-14 h-14 shrink-0 object-contain bg-custom-brown-1 rounded-md p-1.5"
        src={imgUrl}
        width={56}
        height={56}
        alt={imgAlt}
      />
      <h3 className="mx-auto text-2xl my-auto">{name}</h3>
    </div>
  );
};

export default TechItem;
