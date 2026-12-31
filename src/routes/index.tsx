import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, FileText, ScanSearch } from "lucide-react";

import { CartaoMatch } from "@/components/cartao-match";
import { ListaTermos } from "@/components/lista-termos";
import { RegraDeOuro } from "@/components/regra-de-ouro";
import { Button } from "@/components/ui/button";
import { analisar } from "@/lib/ats";

const TITULO = "Ponte Tech — Currículo ATS para quem está migrando para tecnologia";
const DESCRICAO =
  "Cole a vaga de tecnologia e o seu currículo: veja o percentual de match, as palavras-chave que o ATS procura e gere uma versão ATS do currículo, sem inventar experiências.";

export const Route = createFileRoute("/")({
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
  component: Inicio,
});

// Exemplo calculado pela mesma regra usada na análise real.
const VAGA_EXEMPLO =
  "Pessoa desenvolvedora front-end júnior. Requisitos: JavaScript, React.js, REST API, Git, testes automatizados e acessibilidade. Boa comunicação e vontade de aprender.";
const CURRICULO_EXEMPLO =
  "Assistente administrativa em transição de carreira. Projetos de estudo com JS e React, publicados no GitHub. Curso de HTML e CSS.";

const PASSOS = [
  { icone: ClipboardList, titulo: "Cole a vaga", texto: "A descrição completa da vaga de tecnologia que você quer." },
  { icone: FileText, titulo: "Cole seu currículo", texto: "O texto do currículo atual, do jeito que está hoje." },
  { icone: ScanSearch, titulo: "Receba a análise", texto: "Match, palavras-chave encontradas e ausentes, e uma versão ATS." },
] as const;

function Inicio() {
  const exemplo = analisar(VAGA_EXEMPLO, CURRICULO_EXEMPLO);

  return (
    <div>
      <section className="border-b border-border bg-muted">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center md:py-16">
          <div className="min-w-0">
            <p className="font-mono text-sm font-semibold uppercase tracking-wide text-blue">
              Currículo ATS para quem está migrando para tecnologia
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-primary sm:text-5xl">
              Ponte Tech
            </h1>
            <p className="mt-4 text-xl leading-snug text-foreground">
              Seu currículo pode ser bom e mesmo assim nunca chegar ao RH: o sistema ATS barra antes,
              porque não encontra os termos da vaga.
            </p>
            <p className="mt-3 text-base text-muted-foreground">
              O Ponte Tech compara a vaga de tecnologia com o seu currículo e mostra, com uma regra
              simples e aberta, o que o ATS encontra e o que está faltando.
            </p>
            <Button asChild variant="highlight" size="xl" className="mt-6 w-full sm:w-auto">
              <Link to="/analise">
                Começar análise <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-3 text-sm text-muted-foreground">
              Sem cadastro. Seus textos ficam apenas neste navegador.
            </p>
          </div>

          <figure className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <figcaption className="mb-4 font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Exemplo de análise
            </figcaption>
            {exemplo.percentual !== null ? (
              <CartaoMatch
                percentual={exemplo.percentual}
                encontradas={exemplo.encontradas.length}
                total={exemplo.totalVaga}
                rotulo="Vaga front-end júnior"
              />
            ) : null}
            <div className="mt-5 space-y-4">
              <ListaTermos
                nivel="h3"
                titulo="Encontradas"
                tipo="encontrada"
                termos={exemplo.encontradas.map((t) => t.label)}
                vazio="Nenhuma."
              />
              <ListaTermos
                nivel="h3"
                titulo="Ausentes"
                tipo="ausente"
                termos={exemplo.ausentes.map((t) => t.label)}
                vazio="Nenhuma."
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 md:py-14">
        <h2 className="text-2xl font-bold text-primary">Como funciona, em 3 passos</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary font-mono text-lg font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <p.icone className="size-6 text-blue" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-primary">{p.titulo}</h3>
              <p className="mt-1 text-base text-muted-foreground">{p.texto}</p>
            </li>
          ))}
        </ol>

        <RegraDeOuro className="mt-8" />

        <div className="mt-8">
          <Button asChild variant="highlight" size="xl" className="w-full sm:w-auto">
            <Link to="/analise">
              Começar análise <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
