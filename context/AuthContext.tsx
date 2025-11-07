"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@/types/profile_interface";

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // ✅ Load user from localStorage and fetch updated info from API
  useEffect(() => {
    const savedUserId = localStorage.getItem("userId");
    if (savedUserId) {
      fetchFullUser(savedUserId);
    }
  }, []);

  // ✅ Fetch the full user from backend to get profileImage, bio, etc.
  const fetchFullUser = async (userId: string) => {
    try {
      const res = await fetch(`https://localhost:7228/api/User/${userId}`);
      if (!res.ok) throw new Error("Failed to fetch user");

      const data: User = await res.json();
      setUser(data);

      // Update localStorage for persistence
      localStorage.setItem("userId", data.id.toString());
      localStorage.setItem("userName", data.name);
      localStorage.setItem("userEmail", data.email || "");
      localStorage.setItem("userBio", data.bio || "");
      localStorage.setItem("userImage", data.profileImage || "");
    } catch (err) {
      console.error("Error fetching user from API:", err);
    }
  };

  // ✅ When user logs in (after authentication)
  const login = (userData: User) => {
    // Save basic info first
    localStorage.setItem("userId", userData.id.toString());
    localStorage.setItem("userName", userData.name);
    localStorage.setItem("userEmail", userData.email);
    setUser(userData);

    // Fetch full data from API to get updated profileImage, bio, etc.
    fetchFullUser(userData.id.toString());
  };

  const logout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userBio");
    localStorage.removeItem("userImage");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
