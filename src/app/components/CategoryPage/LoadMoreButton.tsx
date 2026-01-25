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
        className="bg-black text-white px-8 py-3 rounded-none hover:bg-gray-800 transition-colors font-medium text-sm tracking-widest uppercase border border-black"
      >
        Charger plus de produits ({remainingCount} restant)
      </button>
    </div>
  );
}
