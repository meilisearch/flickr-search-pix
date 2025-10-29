import { useState, useRef, useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { imagesIndex, ImageDocument } from "@/lib/meilisearch";
import { SearchBar } from "@/components/SearchBar";
import { ImageCard } from "@/components/ImageCard";
import { ImageModal } from "@/components/ImageModal";

const IMAGES_PER_PAGE = 100;

const DEFAULT_QUERIES = [
  "sunset landscape",
  "city architecture",
  "nature wildlife",
  "street photography",
  "ocean waves",
  "mountain peaks",
  "autumn colors",
  "urban night lights",
  "forest trees",
  "flowers macro"
];

const getRandomQuery = () => DEFAULT_QUERIES[Math.floor(Math.random() * DEFAULT_QUERIES.length)];

const Index = () => {
  const [searchQuery, setSearchQuery] = useState(getRandomQuery());
  const [selectedImage, setSelectedImage] = useState<ImageDocument | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["images", searchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      const results = await imagesIndex.search(searchQuery, {
        limit: IMAGES_PER_PAGE,
        offset: pageParam,
        hybrid: {
          embedder: "bedrock",
        },
        showRankingScoreDetails: true,
      });
      return {
        hits: results.hits as ImageDocument[],
        nextOffset: pageParam + IMAGES_PER_PAGE,
        hasMore: results.hits.length === IMAGES_PER_PAGE,
      };
    },
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextOffset : undefined,
    initialPageParam: 0,
  });

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allImages = data?.pages.flatMap((page) => page.hits) ?? [];
  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header with frosted glass */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[rgb(var(--glass-bg))] backdrop-blur-2xl border-b border-[rgb(var(--glass-border))]"></header>

      {/* Image Grid - No gaps, squared images */}
      <main className="py-0">
        {isLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {Array.from({
              length: 42,
            }).map((_, i) => (
              <div
                key={i}
                className="aspect-square bg-muted animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]"
              />
            ))}
          </div>
        ) : allImages.length > 0 ? (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
              {allImages.map((image, index) => (
                <ImageCard key={`${image.url}-${index}`} image={image} onClick={() => setSelectedImage(image)} />
              ))}
            </div>
            {/* Load more trigger */}
            <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
              {isFetchingNextPage && (
                <div className="flex gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-16 px-4">
            <p className="text-lg text-muted-foreground">No images found</p>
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
