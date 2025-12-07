import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { HairImage } from '../lib/supabase';

interface LightboxProps {
  images: HairImage[];
  initialIndex: number;
  onClose: () => void;
}

export default function Lightbox({ images, initialIndex, onClose }: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);

  const currentImage = images[currentIndex];

  function handlePrevious() {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setScale(1);
  }

  function handleNext() {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setScale(1);
  }

  function handleWheel(e: React.WheelEvent) {
    e.preventDefault();
    if (e.deltaY > 0) {
      setScale((prev) => Math.max(0.5, prev - 0.1));
    } else {
      setScale((prev) => Math.min(3, prev + 0.1));
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/95 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 text-white hover:bg-white/20 rounded-full transition-colors z-50"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        className="w-full h-full flex items-center justify-center px-4 py-12"
        onClick={(e) => e.stopPropagation()}
        onWheel={handleWheel}
      >
        <img
          src={currentImage.image_url}
          alt={`髪型 ${currentIndex + 1}`}
          style={{ transform: `scale(${scale})` }}
          className="max-w-full max-h-full object-contain transition-transform duration-200"
        />
      </div>

      {images.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrevious();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white text-sm bg-black/40 px-4 py-2 rounded-full">
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}
