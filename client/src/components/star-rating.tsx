import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
}

export function StarRating({ value, onChange, readonly = false, size = "md" }: StarRatingProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={cn(
            "transition-colors",
            readonly ? "cursor-default" : "cursor-pointer hover-elevate active-elevate-2 rounded-sm"
          )}
          data-testid={`star-rating-${star}`}
        >
          <Star
            className={cn(
              sizeClasses[size],
              star <= value
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function StarRatingDisplay({ value, size = "sm" }: { value: number; size?: "sm" | "md" | "lg" }) {
  return (
    <div className="flex items-center gap-1.5">
      <StarRating value={Math.round(value)} readonly size={size} />
      <span className="text-sm font-medium text-muted-foreground">
        {value.toFixed(1)}
      </span>
    </div>
  );
}
