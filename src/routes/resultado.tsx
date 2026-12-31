import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Info, Lightbulb } from "lucide-react";
import { useMemo } from "react";

import { CartaoMatch } from "@/components/cartao-match";
import { ListaTermos } from "@/components/lista-termos";
import { Passos } from "@/components/passos";
import { RegraDeOuro } from "@/components/regra-de-ouro";
import { SemTextos } from "@/components/sem-textos";
import { Button } from "@/components/ui/button";
import { analisar } from "@/lib/ats";
import { CHAVES, useTextoSalvo } from "@/lib/storage";

const TITULO = "Resultado da análise ATS do currículo — Ponte Tech";
const DESCRICAO =
  "Percentual de match entre currículo e vaga de tecnologia, palavras-chave encontradas e ausentes para o ATS e sugestões honestas de melhoria.";

export const Route = createFileRoute("/resultado")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Resultado,
});

function Resultado() {
  const [vaga, , vagaPronta] = useTextoSalvo(CHAVES.vaga);
  const [curriculo, , cvPronto] = useTextoSalvo(CHAVES.curriculo);
  const analise = useMemo(() => analisar(vaga, curriculo), [vaga, curriculo]);

  if (!vagaPronta || !cvPronto) {
    return <p className="mx-auto max-w-5xl px-4 py-16 text-muted-foreground">Carregando seus textos…</p>;
  }
  if (vaga.trim() === "" || curriculo.trim() === "") return <SemTextos />;

  const { percentual, encontradas, ausentes, extras, totalVaga, sugestoes } = analise;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Passos atual={2} />
      <h1 className="mt-6 text-3xl font-bold text-primary">Resultado da análise</h1>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm">
        {percentual === null ? (
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <Info className="mt-0.5 size-6 shrink-0 text-blue" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-primary">Não foi possível calcular o match</h2>
              <p className="mt-1 text-base text-foreground">
                Não identificamos nenhum termo de tecnologia do nosso dicionário no texto da vaga.
                Confira se você colou a descrição completa, com requisitos.
              </p>
            </div>
          </div>
        ) : (
          <CartaoMatch percentual={percentual} encontradas={encontradas.length} total={totalVaga} />
        )}

        <div className="mt-5 rounded-xl bg-muted p-4">
          <h2 className="text-base font-semibold text-primary">Como este número é calculado</h2>
          <p className="mt-1 text-base text-foreground">
            Match = termos de tecnologia da vaga que aparecem no seu currículo ÷ total de termos de
            tecnologia identificados na vaga × 100.
          </p>
          {percentual !== null ? (
            <p className="mt-2 font-mono text-base font-semibold text-primary">
              {encontradas.length} ÷ {totalVaga} × 100 = {percentual}%
            </p>
          ) : null}
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>
              Só contam termos do dicionário interno de habilidades de tecnologia. Palavras
              genéricas da vaga (como "comunicação" ou "benefícios") são ignoradas.
            </li>
            <li>
              Sinônimos valem como o mesmo termo e contam uma vez só: JavaScript e JS, React e
              React.js, API REST e REST API, Git e GitHub.
            </li>
            <li>
              O cálculo é feito por regra fixa, sem IA. É uma estimativa transparente, não a nota de
              um ATS específico.
            </li>
          </ul>
        </div>
      </section>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <ListaTermos
          titulo="Palavras-chave encontradas"
          tipo="encontrada"
          termos={encontradas.map((t) => t.label)}
          vazio="Nenhum termo de tecnologia da vaga aparece no seu currículo."
        />
        <ListaTermos
          titulo="Palavras-chave ausentes"
          tipo="ausente"
          termos={ausentes.map((t) => t.label)}
          vazio="Nenhuma: todos os termos de tecnologia da vaga aparecem no seu currículo."
        />
      </div>

      {extras.length > 0 ? (
        <div className="mt-8">
          <ListaTermos
            titulo="Outras competências que já estão no seu currículo"
            tipo="neutra"
            termos={extras.map((t) => t.label)}
            vazio=""
          />
          <p className="mt-2 text-sm text-muted-foreground">
            A vaga não pede estes termos, então eles não entram no cálculo.
          </p>
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Lightbulb className="size-5 shrink-0 text-blue" aria-hidden="true" />
          Sugestões honestas de melhoria
        </h2>
        <p className="mt-1 text-base font-medium text-foreground">
          Só adicione ao currículo o que for verdade.
        </p>
        {sugestoes.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Não temos sugestões para este currículo e esta vaga.</p>
        ) : (
          <ol className="mt-3 space-y-3">
            {sugestoes.map((s, i) => (
              <li
                key={s}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-accent font-mono text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <p className="min-w-0 text-base text-foreground">{s}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <RegraDeOuro className="mt-8" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="highlight" size="xl">
          <Link to="/curriculo">
            Gerar versão ATS do currículo <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link to="/analise">Editar vaga ou currículo</Link>
        </Button>
      </div>
    </div>
  );
}
