"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { User, PostCardUser } from "@/types/profile_interface";
import LoaderOverlay from "@/Loader/LoaderOverlay";
import axios from "axios";
import Feed from "./components/Feed";
import ComplaintHistory from "@/complaint/ComplaintHistory";
import RemarksPopup from "@/complaint/RemarksPopup";

export default function ProfilePage() {
  const router = useRouter();
  const { user: authUser } = useAuth();

  const [user, setUser] = useState<User | null>(authUser);
  const [activeTab, setActiveTab] = useState("Posts");
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [usersMap, setUsersMap] = useState<{
    [key: number]: PostCardUser | null;
  }>({});
  const [selectedComplaint, setSelectedComplaint] = useState<number | null>(
    null
  );
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);

  const openRemarksFromHistory = (id: number) => {
    setSelectedComplaint(id);
    setIsRemarksOpen(true);
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchUserAndPosts = async () => {
      try {
        // Fetch user profile
        const userRes = await fetch(
          `https://localhost:7228/api/User/${userId}`
        );
        if (!userRes.ok) throw new Error("Failed to fetch user");
        const userData: User = await userRes.json();
        setUser(userData);

        // Fetch user posts
        const postRes = await axios.get(
          `https://localhost:7228/api/Posts/user/${userId}`
        );
        interface PostFromApi {
          postId: number;
          userId: number;
          content?: string | null;
          subText?: string;
          icon?: string;
          createdAt: string;
          media?: any[];
        }

        const postsData: PostFromApi[] = postRes.data.data || [];
        setPosts(postsData);
      } catch (err) {
        console.error("Error fetching profile data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndPosts();
  }, []);

  const goToLogin = () => router.push("/auth/login");
  const goToEditProfile = () => router.push("/profile/edit");

  const renderEmptySection = () => {
    const placeholders = {
      Posts: {
        icon: "📷",
        title: "No Posts Yet",
        msg: "When you share posts, they’ll appear here.",
      },
      Complaints: {
        icon: "🎥",
        title: "No Complaints Yet",
        msg: "When you Post Complaints, they’ll appear here.",
      },
      Reposts: {
        icon: "🔁",
        title: "No Reposts Yet",
        msg: "When you repost content, it’ll show up here.",
      },
      Tagged: {
        icon: "🏷️",
        title: "No Tagged Posts Yet",
        msg: "Photos and videos you’re tagged in will appear here.",
      },
    };

    const content = placeholders[activeTab as keyof typeof placeholders];
    return (
      <div className="text-center">
        <div className="w-24 h-24 mx-auto flex items-center justify-center bg-gray-900 rounded-full">
          <span className="text-4xl opacity-40">{content.icon}</span>
        </div>
        <h2 className="text-lg mt-4 font-semibold">{content.title}</h2>
        <p className="text-gray-500 text-sm mt-1">{content.msg}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center pt-24 pb-10 px-4">
      {loading && <LoaderOverlay />}

      {/* Profile Header */}
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32">
          <Image
            src={
              user?.profileImage
                ? `https://localhost:7228${user.profileImage}`
                : "avatar.png"
            }
            alt="Profile Picture"
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 200px"
            onError={(e) => (e.currentTarget.src = "/profile-placeholder.png")}
            className="object-cover rounded-full border border-gray-700 shadow-md"
          />
        </div>

        <h1 className="text-lg font-semibold mt-4 tracking-wide">
          {user?.name || "Neighborhood User"}
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          {user?.bio || "Be part of your local community updates"}
        </p>

        <div className="flex justify-center gap-10 mt-6">
          {["Posts", "Neighbors", "Local Friends"].map((label) => (
            <div key={label} className="text-center">
              <p className="text-white text-lg font-semibold">
                {label === "Posts" ? posts.length : 0}
              </p>
              <p className="text-gray-500 text-xs">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          {authUser ? (
            <button
              onClick={goToEditProfile}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-md font-medium transition text-sm"
            >
              Edit Profile
            </button>
          ) : (
            <button
              onClick={goToLogin}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-md font-medium transition text-sm"
            >
              Log In
            </button>
          )}
        </div>
      </div>

      <div className="w-full border-t border-gray-800 my-10 max-w-md" />

      {/* Tabs */}
      <div className="w-full max-w-md">
        <div className="flex justify-around text-gray-400 text-sm border-b border-gray-800 pb-2">
          {["Posts", "Complaints", "Reposts", "Tagged"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 transition ${
                activeTab === tab
                  ? "text-white border-b-2 border-purple-500 font-medium"
                  : "hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
  <div className="text-left mt-12 w-full max-w-md">
        {/* <Feed /> */}
        {activeTab === "Posts" ? (
          posts.length > 0 ? (
            <Feed />
          ) : (
            renderEmptySection()
          )
        ) : activeTab === "Complaints" ? (
          <ComplaintHistory onOpenRemarks={openRemarksFromHistory} />
        ) : (
          renderEmptySection()
        )}
        {isRemarksOpen && selectedComplaint && (
          <RemarksPopup
            complaint={{ complaintId: selectedComplaint }}
            open={isRemarksOpen}
            onClose={() => {
              setIsRemarksOpen(false);
              setSelectedComplaint(null);
            }}
            onRemarkChange={(count) => {
              console.log("Remarks updated:", count);
            }}
            user={authUser ?? undefined}
          />
        )}
      </div>
    </div>
  );
}
