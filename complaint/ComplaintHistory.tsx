"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { fetchComplaints } from "@/utils/api";
import { useAuth } from "@/context/AuthContext";

interface Complaint {
  complaintId: number;
  userId?: number;
  userType?: string;
  title?: string;
  description?: string;
  category?: string;
  customCategory?: string;
  priority?: string;
  location?: string;
  nearestPopularPlace?: string;
  scope?: string;
  taggedPersons?: string;
  pollVotes?: number;
  likes?: number;
  dislikes?: number;
  mediaUrls?: any;
  remarks?: string;
  isAnonymous?: boolean;
  assignedDepartment?: string;
  customDepartment?: string;
  submittedAt?: string;
  status?: string;
}

interface Props {
  onOpenRemarks?: (complaintId: number) => void;
  refreshToggle?: number | string;
  onCreate?: () => void;
}

export default function ComplaintHistory({
  onOpenRemarks,
  refreshToggle,
  onCreate,
}: Props) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voteState, setVoteState] = useState<
    Record<number, "like" | "dislike" | null>
  >({});

  const [preview, setPreview] = useState<{
    urls: string[];
    index: number;
  } | null>(null);

  const getMediaSrc = (url?: string | null) => {
    if (!url) return "/profile-placeholder.png";
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith("/")) return `https://localhost:7228${trimmed}`;
    return `https://localhost:7228/${trimmed}`;
  };

  const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);

  const normalizeMediaUrls = (m?: any): string[] => {
    if (!m) return [];
    if (Array.isArray(m)) return m.filter(Boolean).map(String);
    if (typeof m === "string") {
      try {
        const parsed = JSON.parse(m);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch {
        // not JSON
      }
      if (m.includes(",")) {
        return m
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return m ? [m.trim()] : [];
    }
    return [];
  };

  const loadComplaints = async () => {
    if (!user?.id) {
      setError("Please log in to view your complaints.");
      setComplaints([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchComplaints(user.id);
      const list = Array.isArray(data) ? data : [];

      // optionally augment with reaction counts/status (best-effort)
      const withReactions = await Promise.all(
        list.map(async (c: Complaint) => {
          try {
            const res = await fetch(
              `https://localhost:7228/api/ComplaintReactions/status?complaintId=${c.complaintId}&userId=${user.id}`
            );
            if (!res.ok) return c;
            const d = await res.json();
            return {
              ...c,
              likes: d.likeCount ?? c.likes ?? 0,
              dislikes: d.dislikeCount ?? c.dislikes ?? 0,
            } as Complaint;
          } catch {
            return c;
          }
        })
      );

      withReactions.sort((a, b) => {
        const ta = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
        const tb = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
        return tb - ta || (b.complaintId || 0) - (a.complaintId || 0);
      });

      setComplaints(withReactions);

      // restore persisted vote state
      const saved =
        typeof window !== "undefined"
          ? localStorage.getItem("complaintVotes")
          : null;
      if (saved) {
        try {
          setVoteState(JSON.parse(saved));
        } catch {}
      }

      setError(null);
    } catch (err: any) {
      console.error("Failed to load complaints:", err);
      setError("Failed to load complaints.");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, refreshToggle]);

  if (loading)
    return <p className="text-gray-400 text-center">Loading complaints...</p>;
  if (error) return <p className="text-red-400 text-center">{error}</p>;
  if (complaints.length === 0)
    return (
      <div className="w-full flex flex-col items-center justify-center py-8">
        <div className="max-w-md text-center bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-white mb-2">No complaints yet</h3>
          <p className="text-gray-400 mb-4">You haven't posted any complaints yet. If you have a problem, register it here.</p>
          <div className="flex justify-center">
            <button
              onClick={() => onCreate?.()}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white"
            >
              Register a complaint
            </button>
          </div>
        </div>
      </div>
    );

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

  const getTimeAgo = (timestamp?: string | Date) => {
    if (!timestamp) return "Unknown";
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const openPreview = (urls: string[], index: number) =>
    setPreview({ urls, index });
  const closePreview = () => setPreview(null);
  const gotoPrev = () =>
    setPreview((p) => (p ? { ...p, index: Math.max(0, p.index - 1) } : p));
  const gotoNext = () =>
    setPreview((p) =>
      p ? { ...p, index: Math.min(p.urls.length - 1, p.index + 1) } : p
    );

  const handleReaction = async (id: number, type: "like" | "dislike") => {
    // optimistic UI update
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.complaintId !== id) return c;

        const current = voteState[id] ?? null;
        let likes = c.likes ?? 0;
        let dislikes = c.dislikes ?? 0;
        let newState: "like" | "dislike" | null = null;

        if (current === type) {
          if (type === "like") likes = Math.max(0, likes - 1);
          else dislikes = Math.max(0, dislikes - 1);
          newState = null;
        } else {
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

    // sync with server
    try {
      const res = await fetch(
        `https://localhost:7228/api/ComplaintReactions/toggle?complaintId=${id}&userId=${
          user?.id || 0
        }&reactionType=${type}`,
        { method: "POST", headers: { "Content-Type": "application/json" } }
      );
      if (!res.ok) throw new Error("Failed to update reaction");
      const updated = await res.json();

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

      const newVoteState: Record<number, "like" | "dislike" | null> = {
        ...voteState,
        [id]: updated.liked ? "like" : updated.disliked ? "dislike" : null,
      };
      if (typeof window !== "undefined")
        localStorage.setItem("complaintVotes", JSON.stringify(newVoteState));
      setVoteState(newVoteState);
    } catch (err) {
      console.error("Reaction sync failed:", err);
    }
  };

  return (
    <div className="w-full space-y-4">
      {complaints.map((c) => {
        const mediaList = normalizeMediaUrls(c.mediaUrls);
        // normalize to absolute/consistent srcs and dedupe by final src to avoid duplicates
        const uniqueMedia = Array.from(
          new Set(mediaList.map((u) => getMediaSrc(u)))
        ).filter(Boolean) as string[];
        return (
          <div
            key={c.complaintId}
            className="w-full bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-purple-500/30"
          >
            <h3 className="text-xl font-bold text-white mb-2">{c.title}</h3>

            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              {c.description}
              {c.description && c.description.length > 100 && (
                <button className="text-purple-400 ml-2 hover:text-purple-300 text-sm font-medium">
                  Read more
                </button>
              )}
            </p>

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
                {c.scope || "N/A"}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="text-gray-400">
                  Category:{" "}
                  <span className="text-white font-medium">
                    {c.category || "General"}
                  </span>
                  {c.customCategory && (
                    <span className="text-gray-500"> ({c.customCategory})</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <div className="text-gray-400">
                  Assigned Department:{" "}
                  <span className="text-white font-medium">
                    {c.assignedDepartment || "—"}
                  </span>
                  {c.customDepartment && (
                    <span className="text-gray-500">
                      {" "}
                      ({c.customDepartment})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <span className="text-gray-400 flex-1">
                  {c.location || "Location not specified"}
                  {c.nearestPopularPlace && (
                    <span className="text-gray-500">
                      {" "}
                      - Near {c.nearestPopularPlace}
                    </span>
                  )}
                </span>
              </div>
            </div>

            {uniqueMedia.length > 0 && (
              <div className="mt-3">
                {/* show a single deduped thumbnail; click to open the full preview */}
                {(() => {
                  const src = uniqueMedia[0];
                  return (
                    <div
                      onClick={() => openPreview(uniqueMedia, 0)}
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

            {/* Footer: reactions + remarks button + submitted time */}
            <footer
              className="flex flex-wrap items-center justify-between pt-4 border-t border-gray-700/50 gap-4 relative"
              aria-label="Complaint actions"
            >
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
                </button>
              </div>

              <div className="flex-1 flex justify-center">
                <div className="relative mt-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenRemarks?.(c.complaintId)}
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
