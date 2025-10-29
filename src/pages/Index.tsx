import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { imagesIndex, ImageDocument, SearchFilters, buildFilterString } from "@/lib/meilisearch";
import { SearchBar } from "@/components/SearchBar";
import { FilterSidebar } from "@/components/FilterSidebar";
import { ImageCard } from "@/components/ImageCard";
import { ImageModal } from "@/components/ImageModal";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedImage, setSelectedImage] = useState<ImageDocument | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  const { data, isLoading } = useQuery({
    queryKey: ["images", searchQuery, filters],
    queryFn: async () => {
      const filterString = buildFilterString(filters);
      const results = await imagesIndex.search(searchQuery, {
        filter: filterString || undefined,
        limit: 100,
        hybrid: {
          embedder: "bedrock"
        },
        showRankingScoreDetails: true,
      });
      return results.hits as ImageDocument[];
    },
  });

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b shadow-soft">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Image Search
            </h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden"
            >
              {showFilters ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
            </Button>
          </div>
          <div className="flex justify-center">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-32">
              <FilterSidebar filters={filters} onFiltersChange={setFilters} />
            </div>
          </aside>

          {/* Image Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-video bg-muted rounded-lg animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]"
                  />
                ))}
              </div>
            ) : data && data.length > 0 ? (
              <>
                <div className="mb-4 text-sm text-muted-foreground">
                  Found {data.length} images
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.map((image, index) => (
                    <ImageCard
                      key={`${image.url}-${index}`}
                      image={image}
                      onClick={() => setSelectedImage(image)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-lg text-muted-foreground">
                  No images found. Try adjusting your search or filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
};

export default Index;
