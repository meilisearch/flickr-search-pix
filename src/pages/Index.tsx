import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { imagesIndex, ImageDocument } from "@/lib/meilisearch";
import { SearchBar } from "@/components/SearchBar";
import { ImageCard } from "@/components/ImageCard";
import { ImageModal } from "@/components/ImageModal";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImage, setSelectedImage] = useState<ImageDocument | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["images", searchQuery],
    queryFn: async () => {
      const results = await imagesIndex.search(searchQuery, {
        limit: 1000,
        hybrid: {
          embedder: "bedrock"
        },
        showRankingScoreDetails: true,
      });
      return results.hits as ImageDocument[];
    },
  });

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header with frosted glass */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[rgb(var(--glass-bg))] backdrop-blur-2xl border-b border-[rgb(var(--glass-border))]">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-semibold">
            Library
          </h1>
        </div>
      </header>

      {/* Image Grid - No gaps, squared images */}
      <main className="pt-20">
        {isLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {Array.from({ length: 42 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square bg-muted animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]"
              />
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {data.map((image, index) => (
              <ImageCard
                key={`${image.url}-${index}`}
                image={image}
                onClick={() => setSelectedImage(image)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <p className="text-lg text-muted-foreground">
              No images found
            </p>
          </div>
        )}
      </main>

      {/* Bottom Search Bar */}
      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
};

export default Index;
