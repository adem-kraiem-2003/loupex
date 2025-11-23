// app/components/ImageShimmer.tsx
import React from 'react';

interface ImageShimmerProps {
  className?: string;
}

const ImageShimmer: React.FC<ImageShimmerProps> = ({ className }) => {
  return (
    <div 
      className={`absolute inset-0 z-10 overflow-hidden bg-gray-200 animate-shimmer ${className || ''}`}
      style={{
        background: 'linear-gradient(to right, #f2f2f2 8%, #ddd 18%, #f2f2f2 33%)',
        backgroundSize: '1000px 100%',
      }}
    >
      {/* Vous pouvez ajouter un petit spinner au centre si vous voulez aussi */}
      {/* <div className="absolute inset-0 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-400 border-t-transparent"></div>
      </div> */}
    </div>
  );
};

export default ImageShimmer;