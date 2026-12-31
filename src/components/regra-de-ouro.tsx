import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export function RegraDeOuro({ className }: { className?: string }) {
  return (
    <aside
      aria-label="Regra de ouro"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border-2 border-primary bg-card p-4",
        className,
      )}
    >
      <ShieldCheck className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
      <p className="min-w-0 text-base text-foreground">
        <strong className="font-semibold text-primary">Regra de ouro: </strong>
        o Ponte Tech melhora como você se apresenta e nunca inventa cargo, competência, tecnologia
        ou resultado que você não tenha.
      </p>
    </aside>
  );
}
