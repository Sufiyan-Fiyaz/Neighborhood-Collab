"use client";
import { FC } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext"; // make sure you already have this context
import { useRouter } from "next/navigation";

interface ProfileMenuProps {
  onClose: () => void;
}

const ProfileMenu: FC<ProfileMenuProps> = ({ onClose }) => {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    onClose();

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You’ll be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#8b5cf6", // your purple theme
      cancelButtonColor: "#6b7280",  // gray
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      background: "#1a1a1a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      logout(); // clears user from context/localStorage
      Swal.fire({
        icon: "success",
        title: "Logged out successfully!",
        showConfirmButton: false,
        timer: 1500,
        background: "#1a1a1a",
        color: "#fff",
      });

      setTimeout(() => router.push("/profile"), 1500);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-48 bg-[#1a1a1a] text-white rounded-xl shadow-lg overflow-hidden border border-gray-700 animate-fade-in">
      <Link
        href="/profile"
        onClick={onClose}
        className="block px-4 py-2 hover:bg-purple-700 transition"
      >
        👤 View Profile
      </Link>

      <Link
        href="/settings"
        onClick={onClose}
        className="block px-4 py-2 hover:bg-purple-700 transition"
      >
        ⚙️ Settings
      </Link>

      <Link
        href="/help"
        onClick={onClose}
        className="block px-4 py-2 hover:bg-purple-700 transition"
      >
        💬 Help & Feedback
      </Link>

      <button
        onClick={handleLogout}
        className="w-full text-left px-4 py-2 hover:bg-purple-700 transition"
      >
        🚪 Logout
      </button>
    </div>
  );
};

export default ProfileMenu;
