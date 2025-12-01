'use client';

interface LoadMoreButtonProps {
  hasMore: boolean;
  remainingCount: number;
  onLoadMore: () => void;
}

export default function LoadMoreButton({ hasMore, remainingCount, onLoadMore }: LoadMoreButtonProps) {
  if (!hasMore) return null;

  return (
    <div className="flex justify-center mt-12">
      <button
        onClick={onLoadMore}
        className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium"
      >
        Charger plus de produits ({remainingCount} restant)
      </button>
    </div>
  );
}
