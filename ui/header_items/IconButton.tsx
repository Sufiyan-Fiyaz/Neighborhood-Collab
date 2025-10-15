"use client";
import { FC } from "react";

interface IconButtonProps {
  icon: string;
  onClick?: () => void;
}

const IconButton: FC<IconButtonProps> = ({ icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded hover:bg-gray-100 transition"
    >
      <span className={`icon-${icon} text-xl`} />
    </button>
  );
};

export default IconButton;
