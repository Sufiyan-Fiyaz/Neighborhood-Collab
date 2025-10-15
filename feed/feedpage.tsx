"use client";

import { useState, useEffect } from "react";
import FeedForm from "@/components/FeedForm";
import FeedCard from "@/components/FeedCard";
import FeedSkeleton from "@/components/FeedSkeleton";

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔥 Later this will call your API
  useEffect(() => {
    setTimeout(() => {
      setPosts([
        {
          id: 1,
          author: "Rehan Fiaz",
          content: "Just finished working on my Flutter project! 🚀 #CodingLife",
          time: "2h ago",
          image: "/sample1.jpg",
        },
        {
          id: 2,
          author: "Muhammad Sufiyan",
          content: "Exploring Next.js components 💻✨",
          time: "4h ago",
          image: "/sample2.jpg",
        },
      ]);
      setLoading(false);
    }, 1200);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-black text-white flex flex-col items-center py-10 px-4">
      <div className="max-w-xl w-full space-y-6">
        <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent drop-shadow-lg">
          🌌 Community Feed
        </h1>
        <FeedForm />
        {loading ? (
          <>
            <FeedSkeleton />
            <FeedSkeleton />
          </>
        ) : (
          posts.map((post) => <FeedCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
