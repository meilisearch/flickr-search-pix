import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { SearchFilters } from "@/lib/meilisearch";

interface FilterSidebarProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
}

const FORMATS = ["jpeg", "jpg", "png", "gif", "webp"];

export const FilterSidebar = ({ filters, onFiltersChange }: FilterSidebarProps) => {
  const handleFormatToggle = (format: string) => {
    const currentFormats = filters.formats || [];
    const newFormats = currentFormats.includes(format)
      ? currentFormats.filter(f => f !== format)
      : [...currentFormats, format];
    onFiltersChange({ ...filters, formats: newFormats });
  };

  return (
    <Card className="p-6 space-y-6 shadow-soft">
      <div>
        <h3 className="font-semibold text-lg mb-4">Filters</h3>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-medium">Format</Label>
        {FORMATS.map(format => (
          <div key={format} className="flex items-center space-x-3">
            <Checkbox
              id={`format-${format}`}
              checked={filters.formats?.includes(format) || false}
              onCheckedChange={() => handleFormatToggle(format)}
            />
            <label
              htmlFor={`format-${format}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer uppercase"
            >
              {format}
            </label>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <Label className="text-base font-medium">
          Width: {filters.minWidth || 0}px - {filters.maxWidth || 5000}px
        </Label>
        <Slider
          min={0}
          max={5000}
          step={50}
          value={[filters.minWidth || 0, filters.maxWidth || 5000]}
          onValueChange={([min, max]) =>
            onFiltersChange({ ...filters, minWidth: min, maxWidth: max })
          }
          className="w-full"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-base font-medium">
          Height: {filters.minHeight || 0}px - {filters.maxHeight || 5000}px
        </Label>
        <Slider
          min={0}
          max={5000}
          step={50}
          value={[filters.minHeight || 0, filters.maxHeight || 5000]}
          onValueChange={([min, max]) =>
            onFiltersChange({ ...filters, minHeight: min, maxHeight: max })
          }
          className="w-full"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-base font-medium">
          Size: {((filters.minSize || 0) / 1024).toFixed(0)}KB - {((filters.maxSize || 10000000) / 1024).toFixed(0)}KB
        </Label>
        <Slider
          min={0}
          max={10000000}
          step={10000}
          value={[filters.minSize || 0, filters.maxSize || 10000000]}
          onValueChange={([min, max]) =>
            onFiltersChange({ ...filters, minSize: min, maxSize: max })
          }
          className="w-full"
        />
      </div>
    </Card>
  );
};
