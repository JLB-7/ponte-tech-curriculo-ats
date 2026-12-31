import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  titulo: string;
  tipo: "encontrada" | "ausente" | "neutra";
  termos: readonly string[];
  vazio: string;
  nivel?: "h2" | "h3";
};

/** Palavras-chave com ícone e texto, para a informação nunca depender só da cor. */
export function ListaTermos({ titulo, tipo, termos, vazio, nivel = "h2" }: Props) {
  const Titulo = nivel;
  return (
    <section>
      <Titulo className="text-lg font-semibold text-primary">
        {titulo} <span className="font-mono text-base font-normal text-muted-foreground">({termos.length})</span>
      </Titulo>
      {termos.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{vazio}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {termos.map((t) => (
            <li
              key={t}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-base font-medium",
                tipo === "encontrada" && "border border-cyan bg-cyan-soft text-primary",
                tipo === "ausente" && "border-2 border-dashed border-primary bg-card text-primary",
                tipo === "neutra" && "border border-border bg-muted text-foreground",
              )}
            >
              {tipo === "encontrada" ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
              {tipo === "ausente" ? <X className="size-4 shrink-0" aria-hidden="true" /> : null}
              {tipo !== "neutra" ? (
                <span className="sr-only">{tipo === "encontrada" ? "Encontrada: " : "Ausente: "}</span>
              ) : null}
              {t}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
