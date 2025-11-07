"use client";

interface ComplaintCardProps {
  title: string;
  description: string;
  status: "Pending" | "Resolved" | "Rejected";
}

export default function ComplaintCard({ title, description, status }: ComplaintCardProps) {
  const statusColors = {
    Pending: "bg-yellow-500",
    Resolved: "bg-green-500",
    Rejected: "bg-red-500",
  };

  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 shadow-md flex flex-col gap-2">
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="text-gray-300 text-sm">{description}</p>
      <span className={`text-xs px-2 py-1 rounded-full text-black ${statusColors[status]}`}>
        {status}
      </span>
    </div>
  );
}
