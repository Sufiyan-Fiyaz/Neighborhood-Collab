"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "./PostCard";

interface User {
  id: number;
  name: string;
  profileImage: string | null;
}

interface Media {
  mediaUrl: string;
  mediaType: string;
}

interface Post {
  postId: number;
  userId: number;
  content: string | null;
  subText?: string;
  icon?: string;
  createdAt: string;
  media: Media[];
  feeling?: string;
  activity?: string;
  audience?: string;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
  if (!userId) {
  setLoading(false);
  setError("No user ID found in localStorage");
  console.error("❌ No userId in localStorage");
  return;
}

    const fetchUserAndPosts = async () => {
      try {
        // ✅ Fetch current user
        const userRes = await fetch(`https://localhost:7228/api/User/${userId}`);
        if (!userRes.ok) throw new Error("Failed to fetch user");
        const userData: User = await userRes.json();
        setCurrentUser(userData);

        // ✅ Fetch user's posts
        const postRes = await axios.get(`https://localhost:7228/api/Posts/user/${userId}`);
        const postsData: Post[] = (postRes.data.data || []).map((p: any) => ({
          ...p,
          media: Array.isArray(p.media) ? p.media : [],
        }));
        setPosts(postsData);
      } catch (err: any) {
        console.error("❌ Fetch failed:", err);
        setError(err.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndPosts();
  }, []);

  if (loading) return <p className="text-center mt-10 text-white">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      {posts.length > 0 ? (
        posts.map((post) => <PostCard key={post.postId} post={post} user={currentUser} />)
      ) : (
        <p className="text-gray-400 text-center">No posts yet.</p>
      )}
    </div>
  );
}
