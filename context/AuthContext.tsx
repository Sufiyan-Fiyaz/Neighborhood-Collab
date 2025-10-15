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

  useEffect(() => {
    const savedUserId = localStorage.getItem("userId");
    const savedUserName = localStorage.getItem("userName");
    const savedUserEmail = localStorage.getItem("userEmail");
    const savedUserBio = localStorage.getItem("userBio");
    const savedUserImage = localStorage.getItem("userImage");

    if (savedUserId && savedUserName) {
      setUser({
        id: Number(savedUserId),
        name: savedUserName,
        email: savedUserEmail || "",
        bio: savedUserBio || "",
        profileImage: savedUserImage || "",
      });
    }
  }, []);

  const login = (userData: User) => {
    localStorage.setItem("userId", userData.id.toString());
    localStorage.setItem("userName", userData.name);
    localStorage.setItem("userEmail", userData.email);
    if (userData.bio) localStorage.setItem("userBio", userData.bio);
    if (userData.profileImage) localStorage.setItem("userImage", userData.profileImage);

    setUser(userData);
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
