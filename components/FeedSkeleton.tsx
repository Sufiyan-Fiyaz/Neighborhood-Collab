export default function FeedSkeleton() {
  return (
    <div className="animate-pulse bg-gray-900/50 border border-gray-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-gray-700"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 bg-gray-700 rounded"></div>
          <div className="h-2 w-1/4 bg-gray-700 rounded"></div>
        </div>
      </div>
      <div className="h-3 w-full bg-gray-700 rounded"></div>
      <div className="h-3 w-5/6 bg-gray-700 rounded"></div>
    </div>
  );
}
