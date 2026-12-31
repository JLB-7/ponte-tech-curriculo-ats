import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function SemTextos() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-primary">Faltam os textos para analisar</h1>
      <p className="mt-3 text-base text-muted-foreground">
        Não encontramos a vaga e o currículo salvos neste navegador. Cole os dois para continuar.
      </p>
      <Button asChild variant="highlight" size="xl" className="mt-6 w-full sm:w-auto">
        <Link to="/analise">Ir para nova análise</Link>
      </Button>
    </div>
  );
}
