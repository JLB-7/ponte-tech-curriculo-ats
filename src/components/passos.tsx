import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const PASSOS = ["Vaga e currículo", "Análise", "Versão ATS"] as const;

export function Passos({ atual }: { atual: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Etapas">
      <ol className="grid grid-cols-3 gap-2">
        {PASSOS.map((nome, i) => {
          const n = i + 1;
          const feito = n < atual;
          const ativo = n === atual;
          return (
            <li
              key={nome}
              aria-current={ativo ? "step" : undefined}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm",
                ativo && "border-2 border-primary bg-accent font-semibold text-primary",
                feito && "border-border bg-muted text-foreground",
                !ativo && !feito && "border-dashed border-border text-muted-foreground",
              )}
            >
              <span className="flex items-center gap-1.5">
                {feito ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                <span className="font-mono text-xs">
                  {n}/3{feito ? " concluída" : ativo ? " atual" : ""}
                </span>
              </span>
              <span className="block truncate">{nome}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
