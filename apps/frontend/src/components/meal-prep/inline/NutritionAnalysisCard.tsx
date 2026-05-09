// ABOUTME: Open-ended Gen UI card rendered via useDefaultRenderTool for analyze_nutrition results.
// ABOUTME: Parses the JSON result from the backend tool and renders a structured nutrition report.

"use client";

interface BreakdownEntry {
  day?: string;
  meal_type?: string;
  label?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface NutritionResult {
  title?: string;
  summary?: string;
  breakdown?: BreakdownEntry[];
  insight?: string;
}

interface NutritionAnalysisCardProps {
  result: unknown;
  status: "executing" | "complete" | "error";
}

export function NutritionAnalysisCard({ result, status }: NutritionAnalysisCardProps) {
  if (status === "executing") {
    return (
      <div className="my-2 max-w-[420px] animate-pulse rounded-xl border border-border bg-card p-4">
        <div className="mb-3 h-4 w-40 rounded bg-muted" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-3/4 rounded bg-muted" />
        </div>
      </div>
    );
  }

  let data: NutritionResult = {};
  try {
    const raw = typeof result === "string" ? JSON.parse(result) : result;
    data = raw as NutritionResult;
  } catch {
    data = {};
  }

  const { title, summary, breakdown = [], insight } = data;

  return (
    <div className="my-2 max-w-[420px] overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="h-1.5 w-full bg-[#BEC2FF]" />
      <div className="p-4">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          Nutrition Analysis
        </div>
        {title && <div className="text-sm font-semibold text-foreground">{title}</div>}
        {summary && <p className="mt-1 text-xs text-muted-foreground">{summary}</p>}

        {breakdown.length > 0 && (
          <div className="mt-3 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-2.5 py-1.5 text-left font-mono font-medium text-muted-foreground">
                    {breakdown[0]?.day !== undefined ? "Day" : "Meal Type"}
                  </th>
                  <th className="px-2.5 py-1.5 text-right font-mono font-medium text-muted-foreground">Cal</th>
                  <th className="px-2.5 py-1.5 text-right font-mono font-medium text-muted-foreground">P</th>
                  <th className="px-2.5 py-1.5 text-right font-mono font-medium text-muted-foreground">C</th>
                  <th className="px-2.5 py-1.5 text-right font-mono font-medium text-muted-foreground">F</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row, i) => (
                  <tr key={i} className={i < breakdown.length - 1 ? "border-b border-border/50" : ""}>
                    <td className="px-2.5 py-1.5 font-medium text-foreground">
                      {row.label ?? row.day ?? row.meal_type ?? "—"}
                    </td>
                    <td className="px-2.5 py-1.5 text-right tabular-nums text-foreground">{row.calories}</td>
                    <td className="px-2.5 py-1.5 text-right tabular-nums text-[#85ECCE]">{row.protein}g</td>
                    <td className="px-2.5 py-1.5 text-right tabular-nums text-[#3D92E8]">{row.carbs}g</td>
                    <td className="px-2.5 py-1.5 text-right tabular-nums text-[#FFAC4D]">{row.fat}g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {insight && (
          <div className="mt-3 rounded-lg bg-[#BEC2FF1A] p-3 text-xs text-foreground">
            <span className="font-mono text-[10px] uppercase tracking-wide text-[#BEC2FF]">Insight · </span>
            {insight}
          </div>
        )}
      </div>
    </div>
  );
}
