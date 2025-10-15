"use client";
import { FC } from "react";

interface AvatarProps {
  src: string;
  alt?: string;
  size?: number;
}

const Avatar: FC<AvatarProps> = ({ src, alt = "avatar", size = 40 }) => {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="rounded-full object-cover"
    />
  );
};

export default Avatar;
