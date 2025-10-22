"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import axios from "axios";
import { useAuth } from "@/context/AuthContext"; // ✅ Auth Context

interface LikeButtonProps {
  postId: number;
  initialLikeCount: number;
  onLikeChange?: (newCount: number) => void;
}

const LikeButton: React.FC<LikeButtonProps> = ({
  postId,
  initialLikeCount,
  onLikeChange, 
}) => {
  const { user } = useAuth(); // ✅ Logged-in user from context
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [loading, setLoading] = useState(false);

  // ✅ Axios base instance
  const axiosInstance = axios.create({
    baseURL: "https://localhost:7228/api",
    headers: { "Content-Type": "application/json" },
  });

  // ✅ Fetch current like status + count
  useEffect(() => {
    if (!user?.id || !postId) return;

    const fetchLikeData = async () => {
      try {
        const [isLikedRes, countRes] = await Promise.all([
          axiosInstance.get(`/Likes/isLiked`, {
            params: { postId, userId: user.id },
          }),
          axiosInstance.get(`/Likes/${postId}`),
        ]);

        setLiked(isLikedRes.data.isLiked);
        setLikeCount(countRes.data.likeCount);
      } catch (err) {
        console.error("❌ Error fetching like data:", err);
      }
    };

    fetchLikeData();
  }, [postId, user?.id]);

  // ✅ Toggle Like / Unlike
 const handleLikeToggle = async () => {
  if (!user?.id || loading) return;
  setLoading(true);

  try {
    const res = await axiosInstance.post(`/Likes/toggle`, null, {
      params: { postId, userId: user.id },
    });

    const { liked: newLiked, likeCount: updatedCount } = res.data;
    setLiked(newLiked);
    setLikeCount(updatedCount);

    // Parent ko notify karte hain
    if (onLikeChange) onLikeChange(updatedCount);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  return (
    <button
      onClick={handleLikeToggle}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition duration-200 hover:bg-[#3A3B3C] ${
        liked ? "text-blue-500" : "text-gray-400"
      }`}
    >
      {liked ? (
        <Image
          src="data:image/svg+xml,%3Csvg fill='none' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M16.0001 7.9996c0 4.418-3.5815 7.9996-7.9995 7.9996S.001 12.4176.001 7.9996 3.5825 0 8.0006 0C12.4186 0 16 3.5815 16 7.9996Z' fill='url(%23paint0_linear_15251_63610)'/%3E%3Cpath d='M16.0001 7.9996c0 4.418-3.5815 7.9996-7.9995 7.9996S.001 12.4176.001 7.9996 3.5825 0 8.0006 0C12.4186 0 16 3.5815 16 7.9996Z' fill='url(%23paint1_radial_15251_63610)'/%3E%3Cpath d='M16.0001 7.9996c0 4.418-3.5815 7.9996-7.9995 7.9996S.001 12.4176.001 7.9996 3.5825 0 8.0006 0C12.4186 0 16 3.5815 16 7.9996Z' fill='url(%23paint2_radial_15251_63610)' fill-opacity='.5'/%3E%3Cpath d='M7.3014 3.8662a.6974.6974 0 0 1 .6974-.6977c.6742 0 1.2207.5465 1.2207 1.2206v1.7464a.101.101 0 0 0 .101.101h1.7953c.992 0 1.7232.9273 1.4917 1.892l-.4572 1.9047a2.301 2.301 0 0 1-2.2374 1.764H6.9185a.5752.5752 0 0 1-.5752-.5752V7.7384c0-.4168.097-.8278.2834-1.2005l.2856-.5712a3.6878 3.6878 0 0 0 .3893-1.6509l-.0002-.4496ZM4.367 7a.767.767 0 0 0-.7669.767v3.2598a.767.767 0 0 0 .767.767h.767a.3835.3835 0 0 0 .3835-.3835V7.3835A.3835.3835 0 0 0 5.134 7h-.767Z' fill='%23fff'/%3E%3Cdefs%3E%3CradialGradient id='paint1_radial_15251_63610' cx='0' cy='0' r='1' gradientUnits='userSpaceOnUse' gradientTransform='rotate(90 .0005 8) scale(7.99958)'%3E%3Cstop offset='.5618' stop-color='%230866FF' stop-opacity='0'/%3E%3Cstop offset='1' stop-color='%230866FF' stop-opacity='.1'/%3E%3C/radialGradient%3E%3CradialGradient id='paint2_radial_15251_63610' cx='0' cy='0' r='1' gradientUnits='userSpaceOnUse' gradientTransform='rotate(45 -4.5257 10.9237) scale(10.1818)'%3E%3Cstop offset='.3143' stop-color='%2302ADFC'/%3E%3Cstop offset='1' stop-color='%2302ADFC' stop-opacity='0'/%3E%3C/radialGradient%3E%3ClinearGradient id='paint0_linear_15251_63610' x1='2.3989' y1='2.3999' x2='13.5983' y2='13.5993' gradientUnits='userSpaceOnUse'%3E%3Cstop stop-color='%2302ADFC'/%3E%3Cstop offset='.5' stop-color='%230866FF'/%3E%3Cstop offset='1' stop-color='%232B7EFF'/%3E%3C/linearGradient%3E%3C/defs%3E%3C/svg%3E"
          alt="Liked"
          width={20}
          height={20}
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 50 50"
        >
          <path
            fill="#9CA3AF"
            d="M40 23.2c0-2.1-1.7-3.2-4-3.2h-6.7c.5-1.8.7-3.5.7-5c0-5.8-1.6-7-3-7c-.9 0-1.6.1-2.5.6c-.3.2-.4.4-.5.7l-1 5.4c-1.1 2.8-3.8 5.3-6 7V36c.8 0 1.6.4 2.6.9c1.1.5 2.2 1.1 3.4 1.1h9.5c2 0 3.5-1.6 3.5-3c0-.3 0-.5-.1-.7c1.2-.5 2.1-1.5 2.1-2.8c0-.6-.1-1.1-.3-1.6c.8-.5 1.5-1.4 1.5-2.4c0-.6-.3-1.2-.6-1.7c.8-.6 1.4-1.6 1.4-2.6"
          />
          <path
            fill="#9CA3AF"
            d="M16 38h-6c-1.1 0-2-.9-2-2V22c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2m-6-16v14h6V22z"
          />
        </svg>
      )}
      <span className="text-sm font-medium">
        Like
      </span>
    </button>
  );
};

export default LikeButton;
