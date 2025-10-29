import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchBar = ({ value, onChange }: SearchBarProps) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && value) {
      onChange("");
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-2xl">
      <div className="relative bg-[rgb(var(--glass-bg))] backdrop-blur-[40px] border border-[rgb(var(--glass-border))] rounded-full shadow-[0_8px_32px_0_rgba(0,0,0,0.1)]">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-foreground/70 h-5 w-5" />
        <Input
          type="search"
          placeholder="Search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="pl-14 pr-14 h-14 text-base bg-transparent border-0 focus-visible:ring-0 rounded-full placeholder:text-foreground/50"
        />
        /* {value && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-foreground/10 hover:bg-foreground/20"
          >
            <X className="h-4 w-4" />
          </Button>
        )} */
      </div>
    </div>
  );
};
