"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@/types/profile_interface";
import {
  saveAccount,
  removeAccount,
  getSelectedAccountId,
  setSelectedAccountId,
  getSelectedAccount,
  Account as SavedAccount,
} from "@/utils/accounts";

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  switchAccount: (acc: SavedAccount) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // ✅ Load user from localStorage and fetch updated info from API
  useEffect(() => {
    // Prefer the selected saved account (managed by utils/accounts). If none,
    // fall back to raw localStorage keys (legacy behaviour).
    const sel = getSelectedAccount();
    const storedToken = localStorage.getItem("authToken");
    if (sel) {
      if (sel.token) {
        // if token available, set it and fetch full user
        localStorage.setItem("authToken", sel.token);
        localStorage.setItem("userId", sel.id.toString());
        fetchFullUser(sel.id.toString());
      } else {
        // hydrate lightweight user from saved account
        setUser({
          id: Number(sel.id),
          name: sel.name || "",
          email: sel.email || "",
          profileImage: sel.image || null,
        } as User);
        localStorage.setItem("userId", sel.id.toString());
        if (sel.name) localStorage.setItem("userName", sel.name);
        if (sel.email) localStorage.setItem("userEmail", sel.email);
        if (sel.image) localStorage.setItem("userImage", sel.image);
      }
      return;
    }

    // legacy fallback
    const savedUserId = localStorage.getItem("userId");
    if (savedUserId) {
      if (storedToken) fetchFullUser(savedUserId);
      else {
        const name = localStorage.getItem("userName") || "";
        const email = localStorage.getItem("userEmail") || "";
        const profileImage = localStorage.getItem("userImage") || null;
        setUser({ id: Number(savedUserId), name, email, profileImage } as User);
      }
    }
  }, []);

  // Listen for account changes (switch/remove) from other parts of the app
  useEffect(() => {
    const onAccountsChanged = () => {
      // When accounts change we prefer the selected saved account value
      const sel = getSelectedAccount();
      if (sel) {
        if (sel.token) {
          // set token and fetch full data
          localStorage.setItem("authToken", sel.token as string);
          localStorage.setItem("userId", sel.id.toString());
          fetchFullUser(sel.id.toString());
        } else {
          // lightweight local hydration
          setUser({
            id: Number(sel.id),
            name: sel.name || "",
            email: sel.email || "",
            profileImage: sel.image || null,
          } as User);
          localStorage.setItem("userId", sel.id.toString());
          if (sel.name) localStorage.setItem("userName", sel.name);
          else localStorage.removeItem("userName");
          if (sel.email) localStorage.setItem("userEmail", sel.email);
          else localStorage.removeItem("userEmail");
          if (sel.image) localStorage.setItem("userImage", sel.image);
          else localStorage.removeItem("userImage");
        }
        return;
      }

      // no selected account -> clear user
      setUser(null);
    };

    window.addEventListener("accountsChanged", onAccountsChanged);
    return () => window.removeEventListener("accountsChanged", onAccountsChanged);
  }, []);

  // ✅ Fetch the full user from backend to get profileImage, bio, etc.
  const fetchFullUser = async (userId: string) => {
    try {
      // include auth token if present so the backend recognizes the session
      const token = localStorage.getItem("authToken");
      const origin = process.env.NEXT_PUBLIC_API_ORIGIN || "https://localhost:7228";
      const res = await fetch(`${origin}/api/User/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) throw new Error("Failed to fetch user");

      const data: User = await res.json();
      setUser(data);

      // Update localStorage for persistence
      localStorage.setItem("userId", data.id.toString());
      localStorage.setItem("userName", data.name);
      localStorage.setItem("userEmail", data.email || "");
      localStorage.setItem("userBio", data.bio || "");
      localStorage.setItem("userImage", data.profileImage || "");

      // Also update the saved accounts entry so its image is available
      // for future switches. This ensures accounts saved before we had the
      // canonical profileImage (saved early during login) get enriched.
      try {
        saveAccount({
          id: data.id.toString(),
          name: data.name,
          email: data.email ?? undefined,
          image: data.profileImage ?? undefined,
          token: token ?? undefined,
        } as any);
        // notify UI about the enriched account
        try { window.dispatchEvent(new Event("accountsChanged")); } catch {}
      } catch (err) {
        // non-fatal
        console.warn("fetchFullUser: failed to save account image", err);
      }
    } catch (err) {
      console.error("Error fetching user from API:", err);
    }
  };

  // Switch to a saved account without a full page reload.
  const switchAccount = async (acc: SavedAccount) => {
    try {
      // Persist token if present
      if (acc.token) localStorage.setItem("authToken", acc.token);
      else localStorage.removeItem("authToken");

      // Set selected id in saved accounts
      setSelectedAccountId(acc.id);

      // Update lightweight localStorage fields
      localStorage.setItem("userId", acc.id.toString());
      if (acc.name) localStorage.setItem("userName", acc.name);
      else localStorage.removeItem("userName");
      if (acc.email) localStorage.setItem("userEmail", acc.email);
      else localStorage.removeItem("userEmail");
      if (acc.image) localStorage.setItem("userImage", acc.image);
      else localStorage.removeItem("userImage");

      // If we have a token, fetch full user; otherwise hydrate from saved data
      if (acc.token) {
        await fetchFullUser(acc.id.toString());
      } else {
        setUser({
          id: Number(acc.id),
          name: acc.name || "",
          email: acc.email || "",
          profileImage: acc.image || null,
        } as User);
      }

      try { window.dispatchEvent(new Event("accountsChanged")); } catch {}
      // After dispatching, reload to ensure all app state (including any
      // non-React consumers) is fully refreshed to the selected account.
      try { window.location.reload(); } catch {}
    } catch (err) {
      console.warn("switchAccount error", err);
    }
  };

  // ✅ When user logs in (after authentication)
  const login = (userData: User) => {
    try {
      // Prefer using the current `user` state to capture the previously active account
      // (more reliable than reading localStorage directly).
      if (user && user.id && user.id.toString() !== userData.id.toString()) {
        saveAccount({
          id: user.id.toString(),
          name: user.name ?? undefined,
          email: (user as User).email ?? undefined,
          image: (user as User).profileImage ?? undefined,
        } as any);
      } else {
        // fallback: if no `user` state, try localStorage (older flows)
        const prevId = localStorage.getItem("userId");
        const prevName = localStorage.getItem("userName");
        const prevEmail = localStorage.getItem("userEmail");
        const prevImage = localStorage.getItem("userImage");
        if (prevId && prevId !== userData.id.toString()) {
          saveAccount({
            id: prevId,
            name: prevName ?? undefined,
            email: prevEmail ?? undefined,
            image: prevImage ?? undefined,
          } as any);
        }
      }

      // Save basic info for the newly logged-in user
      localStorage.setItem("userId", userData.id.toString());
      localStorage.setItem("userName", userData.name);
      localStorage.setItem("userEmail", userData.email || "");
      setUser(userData);

      // Also persist the newly logged-in account into saved accounts list
      saveAccount({
        id: userData.id.toString(),
        name: userData.name,
        email: userData.email ?? undefined,
        image: userData.profileImage ?? undefined,
      } as any);

      // notify UI that accounts changed (MenuDrawer, Header)
      try { window.dispatchEvent(new Event("accountsChanged")); } catch {}

      // Fetch full data from API to get updated profileImage, bio, etc.
      fetchFullUser(userData.id.toString());
    } catch (err) {
      console.warn("login: failed to save previous account", err);
      // fallback behavior
      localStorage.setItem("userId", userData.id.toString());
      localStorage.setItem("userName", userData.name);
      localStorage.setItem("userEmail", userData.email || "");
      setUser(userData);
      fetchFullUser(userData.id.toString());
    }
  };

  const logout = () => {
    try {
      // Remove auth token
      localStorage.removeItem("authToken");

      // Remove the currently selected account from saved accounts (user explicitly logged out)
      const sel = getSelectedAccountId() || localStorage.getItem("userId");
      if (sel) {
        removeAccount(sel);
        setSelectedAccountId(null);
      }

      // Clear user fields
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userBio");
      localStorage.removeItem("userImage");
      setUser(null);

      // notify other components (optional)
      try { window.dispatchEvent(new Event('accountsChanged')); } catch {}

      // reload so UI reflects the saved accounts change
      window.location.reload();
    } catch (err) {
      console.warn('logout: error during cleanup', err);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, switchAccount, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
