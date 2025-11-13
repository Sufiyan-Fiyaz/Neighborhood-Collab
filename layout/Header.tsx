"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Bell } from "lucide-react";
import { ChevronLeft } from "lucide-react";
import MenuDrawer from "../ui/header_items/MenuDrawer";
import ProfileMenu from "../ui/Profile_items/ProfileMenu";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCollapsed, setMenuCollapsed] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { user } = useAuth();

  const profileSrc =
    user?.profileImage && !imgError
      ? // avoid double-prefixing an absolute url and prefer NEXT_PUBLIC_API_ORIGIN
        /^https?:\/\//.test(user.profileImage)
        ? user.profileImage
        : `${process.env.NEXT_PUBLIC_API_ORIGIN || "https://localhost:7228"}${
            user.profileImage
          }`
      : "/avatar.png";

  // If accounts change elsewhere, reset image error so a new avatar can load
  useEffect(() => {
    const onAccountsChanged = () => setImgError(false);
    window.addEventListener("accountsChanged", onAccountsChanged);
    return () =>
      window.removeEventListener("accountsChanged", onAccountsChanged);
  }, []);

  return (
    <header className="w-full bg-[#0b0b0b] text-white fixed top-0 left-0 z-50 shadow-lg">
      <div className="px-6 py-3 flex justify-between items-center relative">
        <div className="flex items-center space-x-4">
          {!menuOpen ? (
            <button
              onClick={() => setMenuOpen((s) => !s)}
              aria-label={menuOpen ? "Close sidebar" : "Open sidebar"}
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-800 transition bg-transparent md:hidden"
            >
              <img
                src="/logo1.jpeg"
                alt="Logo"
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-sm font-semibold text-purple-400">
                  Neighborhood Collab
                </span>
                <span className="text-xs text-gray-400">Community</span>
              </div>
              <div className="ml-2">
                {menuOpen ? <ChevronLeft size={22} /> : <Menu size={22} />}
              </div>
            </button>
          ) : (
            <div className="w-0 sm:w-0 md:hidden" />
          )}
          <div className="flex items-center space-x-2">
            <img
              src="/logo1.jpeg"
              alt="Logo"
              className="w-9 h-9 rounded-full"
            />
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

      {/* Sidebar Drawer: desktop persistent, mobile opens as overlay via openMobile */}
      <MenuDrawer
        onClose={() => setMenuOpen(false)}
        collapsed={menuCollapsed}
        onToggleCollapse={() => setMenuCollapsed((s) => !s)}
        openMobile={menuOpen}
      />
    </header>
  );
}
 