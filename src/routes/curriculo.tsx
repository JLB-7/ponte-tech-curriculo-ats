import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  CircleAlert,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Passos } from "@/components/passos";
import { RegraDeOuro } from "@/components/regra-de-ouro";
import { SemTextos } from "@/components/sem-textos";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checklistAts, detectarTermos, montarVersaoAts } from "@/lib/ats";
import { iaDisponivel, melhorarTexto } from "@/lib/ia.functions";
import { entregarArquivo, gerarPdf } from "@/lib/pdf";
import { CHAVES, gravar, ler, useTextoSalvo } from "@/lib/storage";

const TITULO = "Versão ATS do currículo para vaga de tecnologia — Ponte Tech";
const DESCRICAO =
  "Versão ATS do seu currículo, organizada em seções claras e editável, para copiar ou baixar em PDF e enviar para a vaga de tecnologia.";

export const Route = createFileRoute("/curriculo")({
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
  loader: async () => {
    try {
      return await iaDisponivel();
    } catch {
      return { disponivel: false };
    }
  },
  component: VersaoAtsPagina,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p role="alert" className="mx-auto max-w-5xl px-4 py-16 text-destructive">
      Esta página não carregou: {error.message}
    </p>
  ),
  notFoundComponent: () => <SemTextos />,
});

type Salvo = { origem: string; texto: string; comIa: boolean };

function assinatura(vaga: string, curriculo: string): string {
  let h = 0;
  const s = `${vaga}\u0000${curriculo}`;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return `${s.length}:${h}`;
}

function lerSalvo(): Salvo | null {
  try {
    const bruto: unknown = JSON.parse(ler(CHAVES.versao) || "null");
    if (typeof bruto !== "object" || bruto === null) return null;
    const o = bruto as Record<string, unknown>;
    const origem = o["origem"];
    const texto = o["texto"];
    if (typeof origem !== "string" || typeof texto !== "string") return null;
    return { origem, texto, comIa: o["comIa"] === true };
  } catch {
    return null;
  }
}

function VersaoAtsPagina() {
  const { disponivel } = Route.useLoaderData();
  const [vaga, , vagaPronta] = useTextoSalvo(CHAVES.vaga);
  const [curriculo, , cvPronto] = useTextoSalvo(CHAVES.curriculo);
  const pronto = vagaPronta && cvPronto;

  const base = useMemo(() => montarVersaoAts(curriculo, vaga), [curriculo, vaga]);
  const origem = useMemo(() => assinatura(vaga, curriculo), [vaga, curriculo]);

  const [texto, setTexto] = useState("");
  const [comIa, setComIa] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [erroIa, setErroIa] = useState<string | null>(null);

  useEffect(() => {
    if (!pronto) return;
    const salvo = lerSalvo();
    if (salvo && salvo.origem === origem) {
      setTexto(salvo.texto);
      setComIa(salvo.comIa);
    } else {
      setTexto(base.texto);
      setComIa(false);
    }
    setCarregado(true);
  }, [pronto, origem, base.texto]);

  function atualizar(novo: string, ia: boolean) {
    setTexto(novo);
    setComIa(ia);
    gravar(CHAVES.versao, JSON.stringify({ origem, texto: novo, comIa: ia } satisfies Salvo));
  }

  // Carrega o gerador de PDF antes do clique, para o download sair direto do toque.
  const pdfRef = useRef<typeof import("jspdf").jsPDF | null>(null);
  useEffect(() => {
    let vivo = true;
    void import("jspdf").then((m) => {
      if (vivo) pdfRef.current = m.jsPDF;
    });
    return () => {
      vivo = false;
    };
  }, []);

  const chamarIa = useServerFn(melhorarTexto);
  const ia = useMutation({
    mutationFn: (dados: { textoAtual: string; original: string }) => chamarIa({ data: dados }),
    onMutate: () => setErroIa(null),
    onSuccess: (r) => {
      if (r.ok) {
        atualizar(r.texto, true);
        toast.success("Texto reescrito com IA. Revise antes de enviar.");
      } else {
        setErroIa(r.mensagem);
      }
    },
    onError: () =>
      setErroIa(
        "Não foi possível falar com a IA agora. Sua versão organizada foi mantida e você pode exportá-la normalmente.",
      ),
  });

  const checklist = useMemo(() => checklistAts(texto), [texto]);
  const termosNovos = useMemo(() => {
    const originais = new Set(detectarTermos(curriculo).map((t) => t.label));
    return detectarTermos(texto)
      .map((t) => t.label)
      .filter((l) => !originais.has(l));
  }, [texto, curriculo]);

  if (!pronto || !carregado) {
    if (pronto && (vaga.trim() === "" || curriculo.trim() === "")) return <SemTextos />;
    return <p className="mx-auto max-w-5xl px-4 py-16 text-muted-foreground">Carregando seus textos…</p>;
  }
  if (vaga.trim() === "" || curriculo.trim() === "") return <SemTextos />;

  const vazio = texto.trim() === "";

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Texto copiado.");
    } catch {
      toast.error("Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.");
    }
  }

  async function baixar() {
    try {
      const Ctor = pdfRef.current ?? (await import("jspdf")).jsPDF;
      await entregarArquivo(gerarPdf(Ctor, texto), "curriculo-ats.pdf");
    } catch {
      toast.error("Não foi possível gerar o PDF. Tente novamente ou copie o texto.");
    }
  }

  function melhorar() {
    ia.mutate({ textoAtual: texto.slice(0, 20000), original: curriculo.slice(0, 20000) });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Passos atual={3} />
      <h1 className="mt-6 text-3xl font-bold text-primary">Versão ATS do currículo</h1>
      <p className="mt-2 text-base text-muted-foreground">
        Organizamos o seu próprio texto em seções claras. Nada foi acrescentado: em Competências
        aparecem só as que já estavam no seu currículo, com as pedidas pela vaga primeiro. Edite à
        vontade.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="versao" className="text-lg font-semibold text-primary">
              Texto do currículo
            </Label>
            <p
              role="status"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2.5 py-1 text-sm font-medium text-foreground"
            >
              {comIa ? <Sparkles className="size-4 shrink-0" aria-hidden="true" /> : null}
              {comIa ? "Versão reescrita com IA" : "Versão organizada, sem IA"}
            </p>
          </div>

          {base.avisos.length > 0 && !comIa ? (
            <ul className="mt-3 space-y-1 rounded-xl border border-border bg-muted p-3 text-sm text-foreground">
              {base.avisos.map((a) => (
                <li key={a} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden="true" />
                  <span className="min-w-0">{a}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <Textarea
            id="versao"
            value={texto}
            onChange={(e) => atualizar(e.target.value, comIa)}
            disabled={ia.isPending}
            spellCheck
            className="mt-3 min-h-[32rem] bg-card p-4 font-mono text-sm leading-relaxed md:text-sm"
          />

          {termosNovos.length > 0 ? (
            <div
              role="alert"
              className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border-2 border-destructive bg-card p-4"
            >
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
              <p className="min-w-0 text-base text-foreground">
                <strong className="font-semibold">Atenção: </strong>
                este texto cita termos que não estavam no seu currículo original:{" "}
                <strong className="font-semibold">{termosNovos.join(", ")}</strong>. Mantenha apenas
                se for verdade; caso contrário, apague.
              </p>
            </div>
          ) : null}

          {erroIa ? (
            <div
              role="alert"
              className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border-2 border-primary bg-card p-4"
            >
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base text-foreground">{erroIa}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="mt-3 h-11 text-base"
                  onClick={melhorar}
                  disabled={ia.isPending || vazio}
                >
                  <RotateCcw aria-hidden="true" /> Tentar novamente
                </Button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {disponivel ? (
              <Button
                type="button"
                size="xl"
                onClick={melhorar}
                disabled={ia.isPending || vazio}
                aria-busy={ia.isPending}
              >
                {ia.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles aria-hidden="true" />
                )}
                {ia.isPending ? "Reescrevendo… pode levar até um minuto" : "Melhorar texto com IA"}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="xl"
              onClick={() => {
                setErroIa(null);
                atualizar(base.texto, false);
                toast("Versão organizada restaurada.");
              }}
              disabled={ia.isPending || (texto === base.texto && !comIa)}
            >
              <RotateCcw aria-hidden="true" /> Restaurar versão organizada
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {disponivel
              ? "A IA reescreve com fidelidade ao seu texto original, sem acrescentar fatos. Se ela falhar, sua versão organizada continua aqui."
              : "A reescrita com IA não está disponível neste app agora. A versão organizada funciona normalmente."}
          </p>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold text-primary">Exportar</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Exporta exatamente o texto que está na tela, {comIa ? "reescrito com IA" : "sem IA"}.
            </p>
            <div className="mt-4 grid gap-3">
              <Button type="button" variant="highlight" size="xl" onClick={baixar} disabled={vazio}>
                <Download aria-hidden="true" /> Baixar em PDF
              </Button>
              <Button type="button" variant="outline" size="xl" onClick={copiar} disabled={vazio}>
                <Copy aria-hidden="true" /> Copiar texto
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold text-primary">Checklist ATS</h2>
            <ul className="mt-3 space-y-3">
              {checklist.map((item) => (
                <li key={item.titulo} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                  <span
                    className={
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md " +
                      (item.ok
                        ? "bg-cyan-soft text-primary"
                        : "border-2 border-dashed border-primary text-primary")
                    }
                  >
                    {item.ok ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <TriangleAlert className="size-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-base font-medium text-foreground">
                      {item.titulo}{" "}
                      <span className="font-mono text-xs font-semibold uppercase text-muted-foreground">
                        {item.ok ? "ok" : "revisar"}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">{item.detalhe}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <Button asChild variant="outline" size="lg" className="h-11 w-full text-base">
            <Link to="/resultado">Voltar ao resultado</Link>
          </Button>
        </aside>
      </div>

      <RegraDeOuro className="mt-8" />
    </div>
  );
}
