"use client";
import { FC } from "react";
import Link from "next/link";

interface MenuDrawerProps {
  onClose: () => void;
}

const MenuDrawer: FC<MenuDrawerProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Drawer Panel */}
      <div className="relative bg-[#0B0B0F] text-gray-200 w-72 h-full p-6 shadow-xl animate-[slideIn_0.4s_ease-out]">
        {/* Logo Section */}
        <div className="flex items-center space-x-3 mb-8">
          <img
            src="/logo1.jpeg"
            alt="App Logo"
            className="w-12 h-12 rounded-xl object-cover"
          />
          <h2 className="text-xl font-semibold text-[#7C3AED]">
            Neighborhood Collab
          </h2>
        </div>

        {/* Menu Links */}
        <nav className="flex flex-col space-y-5 text-lg">
          <Link href="/feed" onClick={onClose} className="hover:text-[#7C3AED] transition">Feed</Link>
          <Link href="/complaints" onClick={onClose} className="hover:text-[#7C3AED] transition">Complaints</Link>
          <Link href="/vendor" onClick={onClose} className="hover:text-[#7C3AED] transition">Vendors</Link>
          <Link href="/about" onClick={onClose} className="hover:text-[#7C3AED] transition">About Us</Link>
          <Link href="/contact" onClick={onClose} className="hover:text-[#7C3AED] transition">Contact</Link>
        </nav>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition text-xl"
        >
          ✕
        </button>
      </div>

      {/* Keyframe Animation */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default MenuDrawer;
