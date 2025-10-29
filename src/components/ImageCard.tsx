import { useState } from "react";
import { ImageDocument } from "@/lib/meilisearch";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Maximize2 } from "lucide-react";

interface ImageCardProps {
  image: ImageDocument;
  onClick: () => void;
}

export const ImageCard = ({ image, onClick }: ImageCardProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <Card className="overflow-hidden group cursor-pointer hover:shadow-medium transition-shadow duration-300">
      <div className="relative aspect-video bg-muted">
        {!isLoaded && !hasError && (
          <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]" />
        )}
        {!hasError ? (
          <img
            src={image.url}
            alt={`${image.width}x${image.height} ${image.format}`}
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              isLoaded ? "opacity-100 animate-fade-in" : "opacity-0"
            }`}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            Failed to load image
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Maximize2 className="text-white h-8 w-8" onClick={onClick} />
        </div>
      </div>
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{image.width} × {image.height}</span>
          <Badge variant="secondary" className="uppercase text-xs">
            {image.format}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground">
          {(image.size / 1024).toFixed(1)} KB
        </div>
      </div>
    </Card>
  );
};
