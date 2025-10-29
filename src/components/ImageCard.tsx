import { useState } from "react";
import { ImageDocument } from "@/lib/meilisearch";

interface ImageCardProps {
  image: ImageDocument;
  onClick: () => void;
}

export const ImageCard = ({ image, onClick }: ImageCardProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  return (
    <div 
      className="group relative overflow-hidden cursor-pointer aspect-square bg-muted"
      onClick={onClick}
    >
      {isLoading && !hasError && (
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]" />
      )}
      {hasError ? (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-xs">
          Failed to load
        </div>
      ) : (
        <img
          src={image.url}
          alt={`Image ${image.width}x${image.height}`}
          className={`w-full h-full object-cover transition-all duration-300 ${
            isLoading ? "opacity-0" : "opacity-100"
          } group-hover:scale-105`}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
    </div>
  );
};
