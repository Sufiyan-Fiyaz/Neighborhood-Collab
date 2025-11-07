"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Bell } from "lucide-react";
import MenuDrawer from "../ui/header_items/MenuDrawer";
import ProfileMenu from "../ui/Profile_items/ProfileMenu";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { user } = useAuth();

  const profileSrc =
    user?.profileImage && !imgError
      ? `https://localhost:7228${user.profileImage}`
      : "/avatar.png";

  return (
    <header className="w-full bg-[#0b0b0b] text-white fixed top-0 left-0 z-50 shadow-lg">
      <div className="px-6 py-3 flex justify-between items-center relative">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setMenuOpen(true)}
            className="p-2 rounded hover:bg-gray-800 transition"
          >
            <Menu size={26} />
          </button>

          <div className="flex items-center space-x-2">
            <img src="/logo1.jpeg" alt="Logo" className="w-9 h-9 rounded-full" />
            <Link
              href="/"
              className="text-xl font-semibold text-purple-400 hover:text-purple-500 transition"
            >
              Neighborhood Collab
            </Link>
          </div>
        </div>

        {/* Right: Notification + Profile */}
        <div className="flex items-center space-x-5 relative">
          {/* Notification Bell */}
          <button className="relative p-2 hover:bg-gray-800 rounded transition">
            <Bell size={22} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full"></span>
          </button>
          {/* Profile Avatar */}
          <div className="flex flex-col items-center relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="focus:outline-none"
            >
              <div className="relative w-10 h-10">
                <Image
                  src={profileSrc}
                  alt={user?.name || "Profile"}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 40px"
                  onError={() => setImgError(true)}
                  className="object-cover rounded-full border border-gray-700 shadow-md hover:scale-105 transition-transform"
                />
              </div>
            </button>

            {/* Profile dropdown */}
            {profileOpen && (
              <div className="absolute top-14">
                <ProfileMenu onClose={() => setProfileOpen(false)} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Drawer */}
      {menuOpen && <MenuDrawer onClose={() => setMenuOpen(false)} />}
    </header>
  );
}
