"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF, FaApple } from "react-icons/fa";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";
import { User } from "@/types/profile_interface";


export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log("Submitting form", form);

    try {
      const response = await fetch("https://localhost:7228/api/User/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      console.log("Response received", response);


      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: errorData?.message || "Check your input and try again",
        });
        return;
      }

       const data = await response.json();
    // console.log("User data", data);


if (data.user && data.user.id && data.user.name && data.user.email) {
  const userData: User = {
    id: Number(data.user.id),
    name: data.user.name,
    email: data.user.email,
  };

        login(userData); // ✅ now fully matches User interface

        Swal.fire({
          icon: "success",
          title: `Welcome ${userData.name}!`,
          text: "Redirecting to profile...",
          timer: 1500,
          showConfirmButton: false,
        });

  // If a `next` param was provided, navigate there after login; otherwise fall back to /profile
  const dest = searchParams?.get("next") || "/profile";
  setTimeout(() => router.push(dest), 1500);
      } else {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: "Incomplete user data returned from server.",
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Cannot reach server. Make sure your backend is running.",
      });
    }
  };


  const goTosignup = () => { router.push("/auth/signup"); };

  return (
    <div className="min-h-screen bg-black flex justify-center items-center px-4">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl max-w-lg w-full p-12 flex flex-col items-center">
        <h2 className="text-4xl font-extrabold mb-3 text-center text-purple-400">
          Welcome Back!
        </h2>
        <p className="text-gray-300 text-center mb-10 text-lg">
          Log in to your account and stay connected with your local community.
        </p>

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="w-full flex flex-col items-center gap-5 mb-6"
        >
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition"
            required
          />
          <button
            type="submit"
            className="w-full px-6 py-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold text-lg transition shadow-lg"
          >
            Log In
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center w-full mb-6">
          <hr className="flex-grow border-gray-600" />
          <span className="mx-3 text-gray-400">or</span>
          <hr className="flex-grow border-gray-600" />
        </div>

        {/* Social Login Buttons */}
        <div className="flex flex-col w-full gap-4">
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-white text-black rounded-xl font-medium hover:shadow-lg transition">
            <FcGoogle size={24} /> Log in with Google
          </button>
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition">
            <FaFacebookF size={20} /> Log in with Facebook
          </button>
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-black text-white border border-gray-500 rounded-xl font-medium hover:shadow-lg transition">
            <FaApple size={22} /> Log in with Apple
          </button>
        </div>

        {/* Links */}
        <p className="text-sm text-gray-400 mt-6 text-center">
          Don’t have an account?{" "}
          <span
            onClick={goTosignup}
            className="text-purple-400 cursor-pointer hover:underline"
          >
            Sign up
          </span>
        </p>
        <p
          onClick={() => router.push("/profile")}
          className="text-sm text-gray-500 cursor-pointer hover:text-purple-400 mt-2"
        >
          ← Back to Profile
        </p>
      </div>
    </div>
  );
}
