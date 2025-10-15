"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF, FaApple } from "react-icons/fa";
import Swal from "sweetalert2";
// import TextField from "@mui/material/TextField";
// import { DatePicker } from "@mui/x-date-pickers/DatePicker";
// import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
// import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    dob: "" as string, // store as string directly
    name: "",
    email: "",
    password: "",
    phone: "",
    gender: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // const dobString = form.dob ? form.dob.toISOString() : null;
    // const payload = { ...form, dob: dobString }; // use this payload

    try {
      const response = await fetch("https://localhost:7228/api/User/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {}
        Swal.fire({
          icon: "error",
          title: "Signup Failed",
          text: errorData?.message || "Check your input and try again",
        });
        return;
      }

      const data = await response.json();
      console.log("Signup successful:", data);

      Swal.fire({
        icon: "success",
        title: "Signup Successful!",
        text: "Redirecting to login...",
        timer: 2000,
        showConfirmButton: false,
      });

      setTimeout(() => router.push("/auth/login"), 2000);
    } catch (err: any) {
      console.error("Signup error:", err);

      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Cannot reach server. Make sure your backend is running and CORS is enabled.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-black flex justify-center items-center px-4">
      {/* Center Card */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl max-w-xl w-full p-12 flex flex-col items-center">
        {/* Welcome Text */}
        <h2 className="text-4xl font-extrabold mb-3 text-center text-purple-400">
          Create Account
        </h2>
        <p className="text-gray-300 text-center mb-10 text-lg">
          Sign up to join your local community and stay updated!
        </p>

        {/* Signup Form */}
        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col items-center gap-5 mb-6"
        >
          <input
            type="text"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition"
            required
          />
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
          <input
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition"
          />
          
 <div className="w-full"> 
  <DatePicker
    selected={form.dob ? new Date(form.dob) : null}
    onChange={(date: Date | null) =>
      setForm({ ...form, dob: date ? date.toISOString() : "" })
    }
    placeholderText="Date of Birth"
    showMonthDropdown
    showYearDropdown
    dropdownMode="select"
    wrapperClassName="w-full" // ← wrapper ko full width kar diya
    className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition placeholder-gray-400"
    calendarClassName="bg-gray-800 text-white rounded-xl p-2 shadow-lg"
    dayClassName={() => "hover:bg-purple-500 rounded-lg transition-colors"}
    popperClassName="bg-gray-800 text-white rounded-xl shadow-lg"
    popperPlacement="bottom-start"
  />
</div>


    

          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="bg-gray-800 text-white px-5 py-4 rounded-xl w-full outline-none focus:ring-2 focus:ring-purple-500 transition"
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 rounded-xl py-4 font-semibold text-lg transition shadow-lg"
          >
            Sign Up
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center w-full mb-6">
          <hr className="flex-grow border-gray-600" />
          <span className="mx-3 text-gray-400">or</span>
          <hr className="flex-grow border-gray-600" />
        </div>

        {/* Social Signup Buttons */}
        <div className="flex flex-col w-full gap-4">
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-white text-black rounded-xl font-medium hover:shadow-lg transition">
            <FcGoogle size={24} /> Sign up with Google
          </button>
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition">
            <FaFacebookF size={20} /> Sign up with Facebook
          </button>
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-black text-white border border-gray-500 rounded-xl font-medium hover:shadow-lg transition">
            <FaApple size={22} /> Sign up with Apple
          </button>
        </div>

        {/* Links */}
        <p className="text-sm text-gray-400 mt-6 text-center">
          Already have an account?{" "}
          <span
            onClick={() => router.push("/auth/login")}
            className="text-purple-400 hover:underline cursor-pointer"
          >
            Log In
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
