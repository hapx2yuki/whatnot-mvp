import { cn } from "@/lib/utils";

const categoryStyles: Record<string, string> = {
  ポケモンカード: "from-sky-950 via-cyan-800 to-emerald-500",
  ワンピースカード: "from-amber-900 via-orange-600 to-rose-400",
  遊戯王: "from-indigo-950 via-violet-700 to-fuchsia-400",
  未開封商品: "from-emerald-950 via-teal-700 to-sky-400",
  サインカード: "from-slate-900 via-slate-700 to-amber-300",
};

export function ListingArt({
  category,
  label,
  className,
}: {
  category: string;
  label: string;
  className?: string;
}) {
  const gradient = categoryStyles[category] ?? "from-slate-900 via-slate-700 to-slate-400";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-inner",
        gradient,
        className
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.35),transparent_35%)]" />
      <div className="relative flex h-full flex-col justify-between">
        <span className="rounded-full bg-white/16 px-3 py-1 text-xs tracking-[0.2em] uppercase text-white/90">
          {category}
        </span>
        <div>
          <p className="text-sm text-white/75">状態説明カード</p>
          <h3 className="text-xl font-semibold">{label}</h3>
        </div>
      </div>
    </div>
  );
}
