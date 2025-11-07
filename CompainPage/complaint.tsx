"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { fetchComplaints } from "@/utils/api";
import ComplaintForm from "../complaint/ComplaintForm";
import ComplaintHistory from "../complaint/ComplaintHistory";
import TermsAndPolicies from "../complaint/TermsAndPolicies";
import Modal from "../complaint/Modal";
import RemarksPopup from "@/complaint/RemarksPopup";

interface Complaint {
  complaintId: number;
  userId: number;
  userType: string;
  title: string;
  description: string;
  category: string;
  customCategory: string;
  priority: string;
  location: string;
  nearestPopularPlace: string;
  scope: string;
  taggedPersons: string;
  pollVotes: number;
  likes?: number;
  dislikes?: number;
  mediaUrls?: any; // accept string | string[] | null
  remarks: string;
  isAnonymous: boolean;
  assignedDepartment: string;
  customDepartment: string;
  submittedAt: string;
}

export default function ComplaintPage() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Track whether a saved session exists in localStorage. We use this to
  // avoid redirecting while AuthProvider is restoring a session.
  const [hasSavedUser, setHasSavedUser] = useState<boolean | null>(null);

  // Only check whether a saved session exists. We DON'T redirect automatically
  // — redirect happens only when the user clicks the Sign In button.
  useEffect(() => {
    try {
      const saved = !!localStorage.getItem("userId");
      setHasSavedUser(saved);
    } catch (e) {
      // If localStorage access fails, treat as no saved user (safe fallback)
      setHasSavedUser(false);
      console.error("Error reading saved session:", e);
    }
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(false);
  const userId = user?.id || 0;
  const [selectedComplaint, setSelectedComplaint] = useState<number | null>(
    null
  );
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const remarkOpenTimer = useRef<number | null>(null);

  // Preview state (urls + current index) — used to show full-screen preview like PostCard
  const [preview, setPreview] = useState<{
    urls: string[];
    index: number;
  } | null>(null);

  const [voteState, setVoteState] = useState<
    Record<number, "like" | "dislike" | null>
  >({});

  const handleSuccess = () => setReload((prev) => !prev);

  // Helper to handle any image/video path safely (same pattern as FeedForm/ComplaintHistory)
  const getMediaSrc = (url?: string | null) => {
    if (!url) return "/profile-placeholder.png";
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith("/")) return `https://localhost:7228${trimmed}`;
    return `https://localhost:7228/${trimmed}`;
  };

  const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);

  // Normalize MediaUrls into a string[] regardless of backend shape
  const normalizeMediaUrls = (m?: any): string[] => {
    if (!m) return [];
    if (Array.isArray(m)) return m.filter(Boolean).map(String);
    if (typeof m === "string") {
      // try parse JSON array
      try {
        const parsed = JSON.parse(m);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch {
        // not JSON — fall back to comma-separated or single url
      }
      // comma-separated fallback
      if (m.includes(",")) {
        return m
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);
      }
      // single url string
      return m ? [m.trim()] : [];
    }
    return [];
  };

  const normalizeTaggedPersons = (t?: any): string[] => {
    if (!t) return [];
    if (Array.isArray(t))
      return t
        .filter(Boolean)
        .map(String)
        .map((s) => s.trim());
    if (typeof t === "string") {
      // try parse JSON array string
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed))
          return parsed
            .filter(Boolean)
            .map(String)
            .map((s) => s.trim());
      } catch {
        // not JSON
      }
      // comma-separated fallback
      if (t.includes(",")) {
        return t
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      // single name
      return t.trim() ? [t.trim()] : [];
    }
    return [];
  };

  useEffect(() => {
    if (!user?.id) return;

    const loadComplaints = async () => {
      setLoading(true);
      try {
        const data = await fetchComplaints(user.id);
        setComplaints(Array.isArray(data) ? data : []);
      } catch (err: any) {
        if (err.response && err.response.status === 404) {
          console.warn("No complaints found for this user.");
          setComplaints([]);
        } else {
          console.error("Error fetching complaints:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    loadComplaints();
  }, [reload, user]);

  const latestComplaints = complaints
    .slice() // avoid mutating original
    .sort(
      (a, b) =>
        new Date(b.submittedAt || "").getTime() -
        new Date(a.submittedAt || "").getTime()
    )
    .slice(0, 2);

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "Emergency":
        return "bg-red-600/10 text-red-600 border-red-600/30 font-bold";
      case "Critical":
        return "bg-red-500/20 text-red-500 border-red-500/30";
      case "High":
        return "bg-orange-500/20 text-orange-500 border-orange-500/30";
      case "Medium":
        return "bg-amber-500/20 text-amber-500 border-amber-500/30";
      case "Low":
        return "bg-green-500/20 text-green-500 border-green-500/30";
      default:
        return "bg-gray-500/20 text-gray-500 border-gray-500/30";
    }
  };

  useEffect(() => {
    const savedVotes = localStorage.getItem("complaintVotes");
    if (savedVotes) {
      try {
        const parsed = JSON.parse(savedVotes) as Record<
          number,
          "like" | "dislike" | null
        >;
        setVoteState(parsed);
      } catch (e) {
        console.error("❌ Error parsing saved votes:", e);
      }
    }
  }, []);
  useEffect(() => {
    return () => {
      if (remarkOpenTimer.current) {
        window.clearTimeout(remarkOpenTimer.current);
      }
    };
  }, []);

  const openRemarksFromHistory = (id: number) => {
    // close history modal first (so its backdrop goes away)
    setShowHistory(false);

    // small delay to let modal close animation/backdrop clear
    if (remarkOpenTimer.current) window.clearTimeout(remarkOpenTimer.current);
    remarkOpenTimer.current = window.setTimeout(() => {
      setSelectedComplaint(id);
      setIsRemarksOpen(true);
      remarkOpenTimer.current = null;
    }, 260); // adjust delay if your modal animation is different
  };

  // ✅ Fetch latest like/dislike count + reaction status after reload
  useEffect(() => {
    const fetchReactionStatus = async () => {
      if (!userId || !complaints.length) return;

      try {
        const updatedComplaints = await Promise.all(
          complaints.map(async (c) => {
            const res = await fetch(
              `https://localhost:7228/api/ComplaintReactions/status?complaintId=${c.complaintId}&userId=${userId}`,
              { method: "GET" }
            );

            if (!res.ok) return c;

            const data = await res.json();

            return {
              ...c,
              likes: data.likeCount ?? c.likes,
              dislikes: data.dislikeCount ?? c.dislikes,
            };
          })
        );

        setComplaints(updatedComplaints);
      } catch (error) {
        console.error("❌ Error fetching reaction status:", error);
      }
    };

    fetchReactionStatus();
  }, [complaints.length, userId]);

  const handleReaction = async (id: number, type: "like" | "dislike") => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.complaintId !== id) return c;

        const current = voteState[id] ?? null;
        let likes = c.likes ?? 0;
        let dislikes = c.dislikes ?? 0;
        let newState: "like" | "dislike" | null = null;

        // ✅ Proper toggle logic
        if (current === type) {
          // Remove current reaction
          if (type === "like") likes = Math.max(0, likes - 1);
          else dislikes = Math.max(0, dislikes - 1);
          newState = null;
        } else {
          // Switch or add new reaction
          if (type === "like") {
            likes += 1;
            if (current === "dislike") dislikes = Math.max(0, dislikes - 1);
          } else {
            dislikes += 1;
            if (current === "like") likes = Math.max(0, likes - 1);
          }
          newState = type;
        }

        setVoteState((prev) => ({ ...prev, [id]: newState }));
        return { ...c, likes, dislikes };
      })
    );

    try {
      const res = await fetch(
        `https://localhost:7228/api/ComplaintReactions/toggle?complaintId=${id}&userId=${userId}&reactionType=${type}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!res.ok) throw new Error("Failed to update reaction");

      const updated = await res.json();

      // ✅ Always sync DB response
      setComplaints((prev) =>
        prev.map((c) =>
          c.complaintId === id
            ? {
                ...c,
                likes: updated.likeCount ?? c.likes,
                dislikes: updated.dislikeCount ?? c.dislikes,
              }
            : c
        )
      );

      // ✅ Persist to localStorage
      const newVoteState: Record<number, "like" | "dislike" | null> = {
        ...voteState,
        [id]: updated.liked ? "like" : updated.disliked ? "dislike" : null,
      };
      localStorage.setItem("complaintVotes", JSON.stringify(newVoteState));
      setVoteState(newVoteState);
    } catch (error) {
      console.error("❌ Reaction sync failed:", error);
    }
  };

  const getScopeColor = (scope?: string) => {
    switch (scope) {
      case "Public":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "Private":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getTimeAgo = (timestamp: string | Date): string => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  // Preview helpers
  const openPreview = (urls: string[], index: number) =>
    setPreview({ urls, index });
  const closePreview = () => setPreview(null);
  const gotoPrev = () =>
    setPreview((p) => (p ? { ...p, index: Math.max(0, p.index - 1) } : p));
  const gotoNext = () =>
    setPreview((p) =>
      p ? { ...p, index: Math.min(p.urls.length - 1, p.index + 1) } : p
    );

  const handleAgreeToTerms = () => {
    try {
      if (user?.id) {
        localStorage.setItem(`termsAccepted_${user.id}`, "1");
      }
    } catch (e) {
      console.error("Could not persist terms acceptance:", e);
    }
    setIsTermsOpen(false);
    setIsModalOpen(true);
  };

  // If the user is not signed in, show a helpful and attractive sign-in card.
  if (!user) {
    // Still checking whether a saved session exists
    if (hasSavedUser === null) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
          <div className="text-center">
            <p className="text-gray-400">Checking session…</p>
          </div>
        </div>
      );
    }

    // Nice sign-in prompt — no automatic redirect. Redirect only when user clicks.
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black to-gray-900 text-white px-4">
        <div className="max-w-lg w-full bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl p-8 text-center shadow-2xl">
          <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center mb-4 ring-4 ring-purple-900/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
              <path d="M3 20a9 9 0 0118 0" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <h2 className="text-2xl font-extrabold text-white mb-2">You're not signed in</h2>
          <p className="text-gray-300 mb-6">Sign in to submit complaints, track updates, and participate in your neighborhood. It's quick and secure.</p>

          <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => router.push(`/auth/login?next=${encodeURIComponent(pathname)}`)}
                className="px-6 py-2 bg-purple-500 hover:bg-purple-600 active:scale-95 rounded-lg font-semibold shadow-lg transition"
              >
                Sign in
              </button>

            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 border border-gray-700 text-gray-300 hover:text-white rounded-lg transition"
            >
              Browse as guest
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-4">You can browse public content without signing in. To create or manage complaints, please sign in.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-black text-white flex flex-col items-center py-10 px-4">
      <div className="max-w-xl w-full space-y-6">
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent drop-shadow-lg">
            Submit a Complaint
          </h1>
          <p className="text-gray-400 mt-2 text-sm tracking-wide">
            Help us improve by sharing your experience.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              // If user already has complaints or previously accepted terms, open form directly
              try {
                const accepted = user?.id
                  ? !!localStorage.getItem(`termsAccepted_${user.id}`)
                  : false;

                if (complaints.length > 0 || accepted) {
                  setIsModalOpen(true);
                } else {
                  // first-time poster — show terms modal
                  setIsTermsOpen(true);
                }
              } catch (e) {
                // fallback: show terms modal
                setIsTermsOpen(true);
              }
            }}
            className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-lg font-medium transition-all duration-200"
          >
            + New Complaint
          </button>

          <button
            onClick={() => setShowHistory((prev) => !prev)}
            className="bg-gray-800 hover:bg-gray-700 px-5 py-2 rounded-lg font-medium transition-all duration-200 border border-gray-700"
          >
            Complaint History
          </button>
        </div>

        {/* Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <ComplaintForm
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSuccess={handleSuccess}
          />
        </Modal>

        {/* Latest Complaints - REDESIGNED */}
        {!loading && latestComplaints.length > 0 && (
          <div className="space-y-4">
            {latestComplaints.map((c) => {
              const mediaList = normalizeMediaUrls(c.mediaUrls);
              // normalize to absolute/consistent srcs and dedupe by the final src
              const dedupedSrcs = Array.from(
                new Set(mediaList.map((u) => getMediaSrc(u)))
              ).filter(Boolean) as string[];

              return (
                <div
                  key={c.complaintId}
                  className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-purple-500/30"
                >
                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-2">
                    {c.title}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                    {c.description}
                    {c.description?.length > 100 && (
                      <button className="text-purple-400 ml-2 hover:text-purple-300 text-sm font-medium">
                        Read more
                      </button>
                    )}
                  </p>

                  {/* Tags Row */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      <svg
                        className="w-3 h-3"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                      </svg>
                      {c.userType || "Resident"}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(
                        c.priority
                      )}`}
                    >
                      <svg
                        className="w-3 h-3"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" />
                      </svg>
                      {c.priority || "Pending"}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getScopeColor(
                        c.scope
                      )}`}
                    >
                      <svg
                        className="w-3 h-3 text-current"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 32 32"
                        fill="currentColor"
                      >
                        <path d="M17 6.5a.5.5 0 0 0-1 0V15H6.5a.5.5 0 0 0 0 1H16v9.469a.5.5 0 0 0 1 0V16h9.469a.5.5 0 0 0 0-1H17z" />
                        <path d="M31.562 15h-2.613C28.461 8.63 23.37 3.539 17 3.051V.5a.5.5 0 0 0-1 0V3C9.17 3 3.565 8.299 3.051 15H.562a.5.5 0 0 0 0 1H3c0 7.168 5.832 13 13 13v2.5a.5.5 0 0 0 1 0v-2.551C23.701 28.435 29 22.83 29 16h2.562a.5.5 0 0 0 0-1M16 28C9.383 28 4 22.617 4 16S9.383 4 16 4s12 5.383 12 12s-5.383 12-12 12" />
                      </svg>
                      {c.scope}
                    </span>
                  </div>

                  {/* Department & Category */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                      <div className="flex-1">
                        <div className="text-gray-400">
                          Category:{" "}
                          <span className="text-white font-medium">
                            {c.category}
                          </span>
                          {c.customCategory && (
                            <span className="text-gray-500">
                              {" "}
                              ({c.customCategory})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                      <svg
                        className="w-4 h-4 text-gray-400 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <div className="flex-1">
                        <div className="text-gray-400">
                          Assigned Department:{" "}
                          <span className="text-white font-medium">
                            {c.assignedDepartment}
                          </span>
                          {c.customDepartment && (
                            <span className="text-gray-500">
                              {" "}
                              ({c.customDepartment})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                      <svg
                        className="w-4 h-4 text-gray-400 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <span className="text-gray-400 flex-1">
                        {c.location}
                        {c.nearestPopularPlace && (
                          <span className="text-gray-500">
                            {" "}
                            - Near {c.nearestPopularPlace}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Media Preview (single deduped thumbnail) */}
                  {dedupedSrcs.length > 0 && (
                    <div className="mt-3">
                      {/* show a single deduped thumbnail; click to open the full preview */}
                      {(() => {
                        const src = dedupedSrcs[0];
                        return (
                          <div
                            onClick={() => openPreview(dedupedSrcs, 0)}
                            className="relative w-full rounded-lg overflow-hidden border border-gray-700 h-40 cursor-pointer"
                          >
                            {isVideoUrl(src) ? (
                              <video
                                src={src}
                                controls
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Image
                                src={src}
                                alt={`media-${c.complaintId}-0`}
                                width={800}
                                height={400}
                                unoptimized
                                className="object-cover w-full h-full"
                              />
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Tagged Persons */}
                  <div className="flex flex-wrap gap-2 mt-3 mb-4 text-gray-400">
                    Tagged Persons:
                    {c.taggedPersons && c.taggedPersons.trim() !== "" ? (
                      c.taggedPersons.split(",").map((person, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-gray-700/50 text-gray-300 border border-gray-600"
                        >
                          <svg
                            className="w-3 h-3 text-purple-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                          </svg>
                          {person.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="ml-2 italic text-gray-500">None</span>
                    )}
                  </div>

                  {/* Footer with Poll + Remarks Popup */}
                  <footer
                    className="flex flex-wrap items-center justify-between pt-4 border-t border-gray-700/50 gap-4 relative"
                    aria-label="Complaint actions"
                  >
                    {/* Left: Reactions (grouped) */}
                    <div
                      className="flex items-center gap-4 text-gray-400 mt-3"
                      role="group"
                      aria-label="Reactions"
                    >
                      <button
                        type="button"
                        onClick={() => handleReaction(c.complaintId, "like")}
                        className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-all duration-200 shadow-sm ${
                          voteState[c.complaintId] === "like"
                            ? "bg-green-700/10 ring-1 ring-green-500 text-green-400"
                            : "bg-gray-800 hover:bg-green-600/10 hover:text-green-300"
                        }`}
                        title="Like"
                        aria-pressed={voteState[c.complaintId] === "like"}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 50 50"
                          aria-hidden
                          focusable="false"
                        >
                          <path
                            fill="currentColor"
                            d="M40 23.2c0-2.1-1.7-3.2-4-3.2h-6.7c.5-1.8.7-3.5.7-5c0-5.8-1.6-7-3-7c-.9 0-1.6.1-2.5.6c-.3.2-.4.4-.5.7l-1 5.4c-1.1 2.8-3.8 5.3-6 7V36c.8 0 1.6.4 2.6.9c1.1.5 2.2 1.1 3.4 1.1h9.5c2 0 3.5-1.6 3.5-3c0-.3 0-.5-.1-.7c1.2-.5 2.1-1.5 2.1-2.8c0-.6-.1-1.1-.3-1.6c.8-.5 1.5-1.4 1.5-2.4c0-.6-.3-1.2-.6-1.7c.8-.6 1.4-1.6 1.4-2.6m-2.1 0c0 1.3-1.3 1.4-1.5 2c-.2.7.8.9.8 2.1s-1.5 1.2-1.7 1.9c-.2.8.5 1 .5 2.2v.2c-.2 1-1.7 1.1-2 1.5c-.3.5 0 .7 0 1.8c0 .6-.7 1-1.5 1H23c-.8 0-1.6-.4-2.6-.9c-.8-.4-1.6-.8-2.4-1V23.5c2.5-1.9 5.7-4.7 6.9-8.2v-.2l.9-5c.4-.1.7-.1 1.2-.1c.2 0 1 1.2 1 5c0 1.5-.3 3.1-.8 5H27c-.6 0-1 .4-1 1s.4 1 1 1h9c1 0 1.9.5 1.9 1.2"
                          />
                          <path
                            fill="currentColor"
                            d="M16 38h-6c-1.1 0-2-.9-2-2V22c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2m-6-16v14h6V22z"
                          />
                        </svg>
                        <span className="text-sm font-medium" aria-hidden>
                          {c.likes || 0}
                        </span>
                        <span className="sr-only">{c.likes || 0} likes</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReaction(c.complaintId, "dislike")}
                        className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-all duration-200 shadow-sm ${
                          voteState[c.complaintId] === "dislike"
                            ? "bg-red-700/10 ring-1 ring-red-500 text-red-400"
                            : "bg-gray-800 hover:bg-red-600/10 hover:text-red-300"
                        }`}
                        title="Dislike"
                        aria-pressed={voteState[c.complaintId] === "dislike"}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="26"
                          height="26"
                          viewBox="0 0 50 50"
                          aria-hidden
                          focusable="false"
                        >
                          <g transform="translate(50 50) scale(-1 -1)">
                            <path
                              fill="currentColor"
                              d="M40 23.2c0-2.1-1.7-3.2-4-3.2h-6.7c.5-1.8.7-3.5.7-5c0-5.8-1.6-7-3-7c-.9 0-1.6.1-2.5.6c-.3.2-.4.4-.5.7l-1 5.4c-1.1 2.8-3.8 5.3-6 7V36c.8 0 1.6.4 2.6.9c1.1.5 2.2 1.1 3.4 1.1h9.5c2 0 3.5-1.6 3.5-3c0-.3 0-.5-.1-.7c1.2-.5 2.1-1.5 2.1-2.8c0-.6-.1-1.1-.3-1.6c.8-.5 1.5-1.4 1.5-2.4c0-.6-.3-1.2-.6-1.7c.8-.6 1.4-1.6 1.4-2.6m-2.1 0c0 1.3-1.3 1.4-1.5 2c-.2.7.8.9.8 2.1s-1.5 1.2-1.7 1.9c-.2.8.5 1 .5 2.2v.2c-.2 1-1.7 1.1-2 1.5c-.3.5 0 .7 0 1.8c0 .6-.7 1-1.5 1H23c-.8 0-1.6-.4-2.6-.9c-.8-.4-1.6-.8-2.4-1V23.5c2.5-1.9 5.7-4.7 6.9-8.2v-.2l.9-5c.4-.1.7-.1 1.2-.1c.2 0 1 1.2 1 5c0 1.5-.3 3.1-.8 5H27c-.6 0-1 .4-1 1s.4 1 1 1h9c1 0 1.9.5 1.9 1.2"
                            />
                            <path
                              fill="currentColor"
                              d="M16 38h-6c-1.1 0-2-.9-2-2V22c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2m-6-16v14h6V22z"
                            />
                          </g>
                        </svg>
                        <span className="text-sm font-medium" aria-hidden>
                          {c.dislikes || 0}
                        </span>
                        <span className="sr-only">
                          {c.dislikes || 0} dislikes
                        </span>
                      </button>
                    </div>

                    {/* Center: Remarks control */}
                    <div className="flex-1 flex justify-center">
                      <div className="relative mt-1.5">
                        {" "}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedComplaint(c.complaintId);
                            setIsRemarksOpen(true);
                          }}
                          className="text-sm text-gray-300 hover:text-purple-300 transition-colors inline-flex items-center gap-2"
                          aria-label={`Open remarks for complaint ${c.complaintId}`}
                        >
                          <svg
                            className="w-5 h-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden
                            focusable="false"
                          >
                            <path
                              d="M4 6a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H8l-4 3V6z"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M8 9h8M8 12h6M8 15h4"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M15.5 7.5l2.2 2.2M17 6l1.5 1.5"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>Remarks</span>
                        </button>
                      </div>
                    </div>
                    {/* Right: Submitted time */}
                    <div className="flex-shrink-0">
                      <time
                        className="text-xs text-gray-500 whitespace-nowrap"
                        dateTime={
                          c.submittedAt
                            ? new Date(c.submittedAt).toISOString()
                            : undefined
                        }
                      >
                        Submitted {getTimeAgo(c.submittedAt)}
                      </time>
                    </div>
                  </footer>
                </div>
              );
            })}
          </div>
        )}

        {/* Single RemarksPopup rendered once (prevents duplicates) */}
        {isRemarksOpen && selectedComplaint && (
          <RemarksPopup
            complaint={{ complaintId: selectedComplaint }}
            open={isRemarksOpen}
            onClose={() => {
              setIsRemarksOpen(false);
              setSelectedComplaint(null);
            }}
            onRemarkChange={(count) => {
              console.log(`Remarks updated: ${count}`);
            }}
            user={user ?? undefined}
          />
        )}

        {/* Empty state */}
        {!loading && latestComplaints.length === 0 && (
          <div className="text-center text-gray-400 bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-md">
            No complaints submitted yet.
          </div>
        )}

        {/* Complaint History (popup) */}
        <Modal isOpen={showHistory} onClose={() => setShowHistory(false)}>
          <div
            className="bg-[#242526] rounded-xl p-5 w-[500px] h-[600px] text-white relative flex flex-col"
            role="dialog"
            aria-label="Complaint History"
          >
            {showHistory && (
              <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
                <div
                  className="bg-[#242526] rounded-xl p-5 w-[500px] h-[600px] text-white relative flex flex-col shadow-2xl"
                  role="dialog"
                  aria-label="Complaint History"
                >
                  {/* Header */}
                  <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                    <h2 className="text-xl font-semibold text-purple-400">
                      Complaint History
                    </h2>
                    <button
                      onClick={() => setShowHistory(false)}
                      className="text-lg text-gray-400 hover:text-purple-400"
                      aria-label="Close"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Scrollable Content */}
                  <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                    <ComplaintHistory
                      key={reload ? "reload-1" : "reload-0"}
                      onOpenRemarks={openRemarksFromHistory}
                    />
                  </div>
                </div>

                {/* Custom Scrollbar Style */}
                <style jsx>{`
                  .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                  }
                  .custom-scrollbar::-webkit-scrollbar-track {
                    background: #3a3b3c;
                    border-radius: 3px;
                  }
                  .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #6b21a8;
                    border-radius: 3px;
                    border: 1px solid #242526;
                  }
                  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: #a855f7;
                  }
                `}</style>
              </div>
            )}
          </div>
        </Modal>

        {/* Terms & Policies */}
        {/* Terms modal used for first-time posters */}
        {isTermsOpen && (
          <TermsAndPolicies
            isOpen={isTermsOpen}
            onClose={() => setIsTermsOpen(false)}
            onAgree={handleAgreeToTerms}
          />
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-md">
          <TermsAndPolicies />
        </div>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 w-full text-center text-sm text-gray-500 py-4 bg-black/60 backdrop-blur-md border-t border-gray-800">
          © {new Date().getFullYear()}{" "}
          <span className="text-purple-400 font-medium">
            Neighborhood Collab
          </span>
          . All rights reserved.
        </footer>
      </div>

      {/* Preview Modal (same behaviour as PostCard) */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closePreview}
        >
          <div
            className="relative max-w-5xl w-auto max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {isVideoUrl(getMediaSrc(preview.urls[preview.index])) ? (
              <video
                src={getMediaSrc(preview.urls[preview.index])}
                controls
                className="w-[1000px] max-w-full max-h-[80vh] object-contain bg-black"
              />
            ) : (
              <Image
                src={getMediaSrc(preview.urls[preview.index])}
                alt="Preview"
                width={1200}
                height={800}
                unoptimized
                className="object-contain w-full h-full bg-black"
              />
            )}

            <button
              onClick={closePreview}
              className="absolute top-3 right-3 text-2xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-110 transition-transform duration-200"
              title="Close"
            >
              ✕
            </button>

            {preview.index > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  gotoPrev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-5xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-125 transition-transform duration-200"
                title="Previous"
              >
                ‹
              </button>
            )}
            {preview.index < preview.urls.length - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  gotoNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-5xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-125 transition-transform duration-200"
                title="Next"
              >
                ›
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
