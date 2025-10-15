"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, Bell } from "lucide-react";
import MenuDrawer from "../ui/header_items/MenuDrawer";
import Avatar from "../ui/header_items/Avatar";
import ProfileMenu from "../ui/Profile_items/ProfileMenu";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="w-full bg-[#0b0b0b] text-white fixed top-0 left-0 z-50 shadow-lg">
      <div className="px-6 py-3 flex justify-between items-center relative">
        {/* Left: Menu + Logo */}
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
          <button className="relative p-2 hover:bg-gray-800 rounded transition">
            <Bell size={22} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full"></span>
          </button>

          <div className="relative">
            <button onClick={() => setProfileOpen(!profileOpen)}>
              <Avatar
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                alt="Profile"
                size={40}
              />
            </button>
            {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
          </div>
        </div>
      </div>

      {menuOpen && <MenuDrawer onClose={() => setMenuOpen(false)} />}
    </header>
  );
}
