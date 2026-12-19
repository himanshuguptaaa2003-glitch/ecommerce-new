export default function Stars({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "lg" }) {
  const full = Math.round(rating);
  return (
    <span className={`inline-flex items-center gap-1 ${size === "lg" ? "text-lg" : "text-xs"}`}>
      <span aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= full ? "text-gold" : "text-petal"}>★</span>
        ))}
      </span>
      {rating > 0 && <span className="text-plum font-medium">{rating.toFixed(1)}</span>}
      {count !== undefined && <span className="text-mauve">({count})</span>}
    </span>
  );
}
