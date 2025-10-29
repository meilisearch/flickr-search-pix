import { useState, useRef, useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { imagesIndex, ImageDocument } from "@/lib/meilisearch";
import { SearchBar } from "@/components/SearchBar";
import { ImageCard } from "@/components/ImageCard";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

const IMAGES_PER_PAGE = 50;

const DEFAULT_QUERIES = [
  "Sunset landscape",
  "City architecture",
  "Nature wildlife",
  "Street photography",
  "Ocean waves",
  "Mountain peaks",
  "Autumn colors",
  "Urban night lights",
  "Forest trees",
  "Flowers macro",
  "Portrait photography",
  "Abstract art",
  "Black and white",
  "Vintage cars",
  "Food photography",
  "Travel destinations",
  "Animals in nature",
  "Beach scenes",
  "Snow landscapes",
  "Desert dunes",
  "Tropical paradise",
  "Storm clouds",
  "River flowing",
  "Butterfly close-up",
  "Bird in flight",
  "Ancient ruins",
  "Modern buildings",
  "Starry night sky",
  "Cherry blossoms",
  "Waterfall cascade",
  "Misty morning",
  "Golden hour",
  "Rain drops",
  "Ice formations",
  "Cactus plants",
  "Coastal cliffs",
  "Urban graffiti",
  "Market scenes",
  "Festival lights",
  "Mountain reflection",
  "Airplane takeoff",
  "Fighter jets formation",
  "Vintage aircraft",
];

const getRandomQuery = () => DEFAULT_QUERIES[Math.floor(Math.random() * DEFAULT_QUERIES.length)];

const Index = () => {
  const [searchQuery, setSearchQuery] = useState(getRandomQuery());
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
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
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextOffset : undefined),
    initialPageParam: 0,
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Scroll to top on new search
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [searchQuery]);

  // Infinite scroll observer - load next page earlier for seamless experience
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { 
        rootMargin: "600px", // Trigger when element is 600px away from viewport
        threshold: 0.1 
      },
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allImages = data?.pages.flatMap((page) => page.hits) ?? [];
  return (
    <>
      <div className="min-h-screen bg-background pb-32">
        {/* Image Grid - No gaps, squared images */}
        <main className="py-0">
          {isLoading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
              {Array.from({
                length: 30,
              }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square bg-muted animate-shimmer bg-gradient-to-r from-muted via-muted-foreground/10 to-muted bg-[length:1000px_100%]"
                  style={{ animationDelay: `${i * 20}ms` }}
                />
              ))}
            </div>
          ) : allImages.length > 0 ? (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
                {allImages.map((image, index) => (
                  <ImageCard key={`${image.url}-${index}`} image={image} priority={index < 14} />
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

        {/* Floating Info Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsInfoOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-[rgb(var(--glass-bg))] backdrop-blur-[6px] shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] border-0 hover:bg-[rgb(var(--glass-bg))]/80 transition-all duration-300"
          title="Image source information"
        >
          <HelpCircle className="h-7 w-7" />
        </Button>

        {/* Bottom Search Bar */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </div>

      {/* Info Modal */}
      <Dialog open={isInfoOpen} onOpenChange={setIsInfoOpen}>
        <DialogContent 
          className="max-w-4xl w-[90vw] max-h-[90vh] bg-[rgb(var(--glass-bg))] backdrop-blur-[6px] border-0 shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle className="text-black">Image Source</DialogTitle>
            <DialogDescription className="text-black/80">
              Information about the image dataset used in this application
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm text-black">
            <div>
              <h3 className="font-semibold mb-2 text-black">Multimedia Commons</h3>
              <p className="text-black/80 mb-4">
                The images displayed in this application are sourced from the{" "}
                <a
                  href="https://registry.opendata.aws/multimedia-commons/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-black font-semibold hover:underline"
                >
                  Multimedia Commons dataset
                </a>
                , a collection of nearly 100 million Creative Commons-licensed Flickr images and videos from the YFCC100M dataset by Yahoo! Labs.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-black">Dataset Details</h3>
              <ul className="list-disc list-inside text-black/80 space-y-1">
                <li>99,171,688 image files</li>
                <li>
                  All images are{" "}
                  <a
                    href="https://creativecommons.org/publicdomain/zero/1.0/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-black font-semibold hover:underline"
                  >
                    Creative Commons licensed
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-black">Meilisearch Setup</h3>
              <p className="text-black/80 mb-3">
                This application uses Meilisearch with Amazon Bedrock's Titan image embedding model to enable semantic image search.
              </p>
              <div className="space-y-3 text-xs">
                <div>
                  <h4 className="font-semibold text-black mb-1">Document Structure</h4>
                  <pre className="bg-black/10 p-2 rounded text-black/80 overflow-x-auto">
{`{
  "url": "https://multimedia-commons.s3-us-west-2.amazonaws.com/...",
  "base64": "[image base64]",
  "width": 500,
  "height": 333,
  "format": "jpeg",
  "size": 72205
}`}
                  </pre>
                </div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Search Configuration</h4>
                  <div className="bg-black/10 rounded p-2">
                    <pre className="text-black/80 overflow-x-auto">
{`{
  "displayedAttributes": ["url"],
  "searchableAttributes": [],
  "embedders": {
    "bedrock": {
      "source": "rest",
      "apiKey": "ABSKQXXXXXX...",
      "dimensions": 1024,
      "url": "https://bedrock-runtime.eu-west-3.amazonaws.com/model/amazon.titan-embed-image-v1/invoke"${isSettingsOpen ? `,
      "indexingFragments": {
        "image": {
          "value": {
            "inputImage": "{{doc.base64}}",
            "embeddingConfig": {
              "outputEmbeddingLength": 1024
            }
          }
        }
      },
      "searchFragments": {
        "text": {
          "value": {
            "inputText": "{{q}}",
            "embeddingConfig": {
              "outputEmbeddingLength": 1024
            }
          }
        }
      },
      "request": "{{fragment}}",
      "response": {
        "embedding": "{{embedding}}"
      },
      "headers": {}` : ''}
    }
  },
  "vectorStore": "experimental"
}`}
                    </pre>
                    <Collapsible open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                      <CollapsibleTrigger className="flex items-center gap-2 text-black/60 hover:text-black transition-colors mt-2 text-xs">
                        <span>{isSettingsOpen ? 'Show Less' : 'Show Complete Settings'}</span>
                        <ChevronDown className={`h-3 w-3 transition-transform ${isSettingsOpen ? 'rotate-180' : ''}`} />
                      </CollapsibleTrigger>
                    </Collapsible>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Example Query</h4>
                  <pre className="bg-black/10 p-2 rounded text-black/80 overflow-x-auto">
{`{
  "q": "Mountain rivers",
  "hybrid": {
    "embedder": "bedrock"
  }
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
export default Index;
