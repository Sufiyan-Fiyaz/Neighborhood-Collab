"use client";

import React, { FC, useEffect, useState, useRef } from "react";
import {
  getSavedAccounts,
  removeAccount,
  Account,
} from "@/utils/accounts";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import {
  Home,
  Bolt,
  Search,
  ClipboardCheck,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  User,
} from "lucide-react";

interface MenuDrawerProps {
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  openMobile?: boolean;
}

const items = [
  { title: "Feed", href: "/feed", icon: Home },
  { title: "Complaints", href: "/complaint", icon: ClipboardCheck },
  { title: "Vendors", href: "/vendor", icon: Bolt },
  { title: "About Us", href: "/about", icon: Search },
  { title: "Contact", href: "/contact", icon: Settings },
];

const MenuDrawer: FC<MenuDrawerProps> = ({
  onClose,
  collapsed,
  onToggleCollapse,
  openMobile = false,
}) => {
  const [localName, setLocalName] = useState<string | null>(null);
  const [localEmail, setLocalEmail] = useState<string | null>(null);
  const [localImage, setLocalImage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const name = localStorage.getItem("userName");
      const email = localStorage.getItem("userEmail");
      const image = localStorage.getItem("userImage");
      setLocalName(name);
      setLocalEmail(email);
      setLocalImage(image);
    } catch (err) {
      console.warn("Could not read user from localStorage", err);
    }
  }, []);

  const normalizeImage = (img?: string | null) => {
    if (!img) return null;
    if (/^https?:\/\//i.test(img)) return img; 
    try {
      const origin =
        process.env.NEXT_PUBLIC_API_ORIGIN || "https://localhost:7228";
      if (img.startsWith("/")) return `${origin}${img}`;
      return `${origin}/${img}`;
    } catch (err) {
      // fallback to current behavior
      if (img.startsWith("/")) return `https://localhost:7228${img}`;
      return img;
    }
  };

  // Account switcher (local-only MVP)
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showAccounts, setShowAccounts] = useState(false);
  const [showMiniMenu, setShowMiniMenu] = useState(false);
  const { switchAccount } = useAuth();
  const profileAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      setAccounts(getSavedAccounts());
    } catch (err) {
      setAccounts([]);
    }
  }, []);

  useEffect(() => {
    const onAccountsChanged = () => {
      try {
        setAccounts(getSavedAccounts());
        const name = localStorage.getItem("userName");
        const email = localStorage.getItem("userEmail");
        const image = localStorage.getItem("userImage");
        setLocalName(name);
        setLocalEmail(email);
        setLocalImage(image);
      } catch (err) {
        // ignore
      }
    };

    window.addEventListener("accountsChanged", onAccountsChanged);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAccounts(false);
    };
    window.addEventListener("keydown", esc);
    const onDocClick = (e: MouseEvent) => {
      if (!profileAreaRef.current) return;
      if (profileAreaRef.current.contains(e.target as Node)) return;
      setShowMiniMenu(false);
    };
    const onEscMini = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMiniMenu(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEscMini);

    return () => {
      window.removeEventListener("accountsChanged", onAccountsChanged);
      window.removeEventListener("keydown", esc);
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEscMini);
    };
  }, []);

  const handleSwitch = (acc: Account) => {
    try {
      switchAccount(acc as any);
      if (onClose) onClose();
    } catch (err) {
      console.warn("Failed to switch account via AuthContext", err);
    }
  };

  const handleRemove = (id: string) => {
    try {
      removeAccount(id);
      setAccounts(getSavedAccounts());
      window.dispatchEvent(new Event("accountsChanged"));
    } catch (err) {
      console.warn("Failed to remove account", err);
    }
  };
  return (
    <>
      {/* Mobile overlay drawer - visible only on small screens when openMobile is true */}
      {openMobile && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />

          <aside
            className={`relative bg-[#0B0B0F] text-gray-200 h-full p-4 shadow-xl transition-all duration-300 animate-[slideIn_0.3s_ease-out] ${
              collapsed ? "w-20" : "w-72"
            }`}
            aria-label="Mobile menu"
          >
            {/* Menu groups / items */}
            <nav className="flex flex-col gap-1" role="navigation">
              {items.map((item) => {
                const Icon = item.icon as any;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-800 transition ${
                      collapsed ? "justify-center" : ""
                    }`}
                  >
                    <Icon size={18} className="text-gray-300" />
                    {!collapsed && (
                      <span className="truncate">{item.title}</span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Footer area (profile / actions) */}
            <div className="absolute bottom-6 left-0 right-0 px-4">
              {!collapsed ? (
                <div className="flex items-center gap-3" ref={profileAreaRef}>
                  <button
                    onClick={() => setShowMiniMenu((s) => !s)}
                    className="flex items-center gap-3 focus:outline-none"
                    aria-expanded={showMiniMenu}
                  >
                    <img
                      src={
                        normalizeImage(localImage) ?? "/profile-placeholder.png"
                      }
                      alt={localName ?? "Profile"}
                      className="w-10 h-10 rounded-full object-cover"
                    />

                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-white truncate">
                        {localName ?? "Guest User"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {localEmail ?? ""}
                      </p>
                    </div>
                  </button>

                  {/* Mini popup: appears near profile area */}
                  {showMiniMenu && (
                    <div className="relative">
                      <div className="absolute -left-2 bottom-12 w-48 bg-[#1b1b1d] border border-gray-800 rounded-lg shadow-xl p-2 z-50">
                        <button
                          onClick={() => {
                            setShowAccounts(true);
                            setShowMiniMenu(false);
                          }}
                          className="w-full text-left px-2 py-2 rounded hover:bg-white/5 flex items-center gap-2 text-sm text-white"
                        >
                          <User size={14} />
                          Manage accounts
                        </button>
                        <Link
                          href="/auth/login"
                          onClick={() => setShowMiniMenu(false)}
                          className="w-full block px-2 py-2 rounded hover:bg-white/5 text-sm text-white"
                        >
                          <div className="flex items-center gap-2">
                            <Plus size={14} /> Add account
                          </div>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex justify-center">
                  <img
                    src={
                      normalizeImage(localImage) ?? "/profile-placeholder.png"
                    }
                    alt={localName || "Profile"}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Keyframe animation */}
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
          </aside>
        </div>
      )}

      {/* Desktop persistent sidebar - visible on md+ */}
      <aside
        className={`hidden md:flex flex-col fixed top-14 bottom-0 left-0 bg-[#0B0B0F] text-gray-200 p-4 shadow-inner transition-all duration-200 ${
          collapsed ? "w-20" : "w-72"
        }`}
        aria-label="Main menu"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {!collapsed && (
              <div className="flex flex-col">
                <h2 className="text-lg font-semibold text-[#7C3AED]">
                  Together Stronger
                </h2>
                <span className="text-xs text-gray-400">
                  Join. Report. Resolve.
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`absolute top-1/2 -right-3 z-20 flex items-center justify-center w-6 h-12 bg-gray-900 text-white rounded-l-lg shadow-md 
             hover:bg-gray-800 transition-all duration-300 ${
               collapsed ? "translate-x-full" : ""
             }`}
            >
              {collapsed ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Menu groups / items */}
        <nav className="flex-1 overflow-y-auto pr-2">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = item.icon as any;
              return (
                <li key={item.title}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-800 transition ${
                      collapsed ? "justify-center" : ""
                    }`}
                  >
                    <Icon size={18} className="text-gray-300" />
                    {!collapsed && (
                      <span className="truncate">{item.title}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer area (profile / actions) - clicking this toggles a mini-popup */}
        <div className="mt-4 relative" ref={profileAreaRef}>
          {!collapsed ? (
            <button
              onClick={() => setShowMiniMenu((s) => !s)}
              className="flex items-center gap-3 w-full text-left focus:outline-none"
              aria-expanded={showMiniMenu}
            >
              <img
                src={normalizeImage(localImage) ?? "/profile-placeholder.png"}
                alt={localName || "Profile"}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="text-sm">{localName ?? "Guest User"}</p>
                <p className="text-xs text-gray-400">{localEmail ?? ""}</p>
              </div>
            </button>
          ) : (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setShowMiniMenu((s) => !s)}
                className="focus:outline-none"
              >
                <img
                  src={normalizeImage(localImage) ?? "/profile-placeholder.png"}
                  alt={localName || "Profile"}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>
            </div>
          )}

          {/* Mini popup for desktop: appears above the footer profile area */}
          {showMiniMenu && (
            <div className="absolute left-4 bottom-20 w-52 bg-[#1b1b1d] border border-gray-800 rounded-lg shadow-xl p-2 z-50">
              <button
                onClick={() => {
                  setShowAccounts(true);
                  setShowMiniMenu(false);
                }}
                className="w-full text-left px-2 py-2 rounded hover:bg-white/5 flex items-center gap-2 text-sm text-white"
              >
                <User size={14} />
                Manage accounts
              </button>
              <Link
                href="/auth/login"
                onClick={() => setShowMiniMenu(false)}
                className="w-full block px-2 py-2 rounded hover:bg-white/5 text-sm text-white"
              >
                <div className="flex items-center gap-2">
                  <Plus size={14} /> Add account
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* Modal / Popup for Manage Accounts (opened from mini popup) */}
        {showAccounts && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* backdrop */}
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowAccounts(false)}
            />

            <div className="relative z-60 w-full max-w-lg mx-4">
              <div className="bg-[#262626] border border-gray-800 rounded-[28px] shadow-2xl overflow-hidden transform transition-all duration-200 scale-100">
                {/* close button absolute */}
                <button
                  aria-label="Close"
                  onClick={() => setShowAccounts(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 rounded"
                >
                  <X size={20} />
                </button>

                <div className="px-8 pt-10 pb-6 text-center">
                  {/* stylized title similar to the screenshot */}
                  <div
                    style={{
                      fontFamily:
                        "Brush Script MT, Lucida Handwriting, cursive",
                    }}
                    className="text-3xl text-white"
                  >
                    Neighborhood Collab
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Switch accounts</p>
                </div>

                <div className="px-6 pb-6 max-h-80 overflow-y-auto space-y-3">
                  {accounts.length === 0 ? (
                    <div className="text-sm text-gray-400 text-center py-6">
                      No saved accounts
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {accounts.map((acc) => (
                        <div
                          key={acc.id}
                          className="flex items-center gap-3 bg-[#1f1f1f] p-3 rounded-lg border border-gray-800 hover:bg-[#262626] transition"
                        >
                          <img
                            src={
                              normalizeImage(acc.image ?? null) ??
                              "/profile-placeholder.png"
                            }
                            alt={acc.name ?? "Account"}
                            className="w-12 h-12 rounded-full object-cover ring-1 ring-neutral-800"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {acc.name}
                            </div>
                            <div className="text-xs text-gray-400 truncate">
                              {acc.email}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                handleSwitch(acc);
                                setShowAccounts(false);
                              }}
                              className="text-sm px-3 py-1 rounded-md text-white bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 transition"
                            >
                              Switch
                            </button>
                            <button
                              onClick={() => handleRemove(acc.id)}
                              className="text-sm px-3 py-1 rounded-md text-white bg-red-600 hover:bg-red-500 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        <style jsx>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </aside>
    </>
  );
};

export default MenuDrawer;
