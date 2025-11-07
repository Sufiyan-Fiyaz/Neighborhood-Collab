"use client";

import "./globals.css";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "../layout/Header";
import SplashScreen from "../ui/landing_page/SplashScreen";
import ProfilePage from "@/profile/page";
import EditProfilePage from "@/profile/edit/edit_page";
import LoginPage from "@/auth/login/page";
import SignupPage from "@/auth/signup/page";
import FeedPage from "@/feed/feedpage";
import ComplaintPage from "@/CompainPage/complaint";
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") {
      const timer = setTimeout(() => setLoading(false), 3000);
      return () => clearTimeout(timer);
    } else {
      setLoading(false);
    }
  }, [pathname]);

  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {loading && pathname === "/" ? (
            <SplashScreen />
          ) : (
            <>
              <Header />
              <main className="pt-16">
                {/* Static routes */}
                {pathname === "/profile" && <ProfilePage />}
                {pathname === "/profile/edit" && <EditProfilePage />}
                {pathname === "/auth/login" && <LoginPage />}
                {pathname === "/auth/signup" && <SignupPage />}
                {pathname === "/feed" && <FeedPage />}
                {pathname === "/complaint" && <ComplaintPage />}

                {/* Default */}
                {pathname !== "/profile" &&
                  pathname !== "/profile/edit" &&
                  pathname !== "/auth/login" &&
                  pathname !== "/auth/signup" &&
                  pathname !== "/feed" &&
                  pathname !== "/complaint" &&
                  children}
              </main>
            </>
          )}
        </AuthProvider>
      </body>
    </html>
  );
}
