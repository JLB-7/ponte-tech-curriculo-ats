import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Passos } from "@/components/passos";
import { RegraDeOuro } from "@/components/regra-de-ouro";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CHAVES, useTextoSalvo } from "@/lib/storage";

const TITULO = "Nova análise de currículo e vaga — Ponte Tech";
const DESCRICAO =
  "Cole a descrição da vaga de tecnologia e o seu currículo atual para ver o match de palavras-chave que o ATS procura.";

export const Route = createFileRoute("/analise")({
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
  component: NovaAnalise,
});

function NovaAnalise() {
  const navigate = useNavigate();
  const [vaga, setVaga] = useTextoSalvo(CHAVES.vaga);
  const [curriculo, setCurriculo] = useTextoSalvo(CHAVES.curriculo);
  const [tentou, setTentou] = useState(false);

  const erroVaga = tentou && vaga.trim() === "" ? "Cole a descrição da vaga para analisar." : null;
  const erroCv = tentou && curriculo.trim() === "" ? "Cole o texto do seu currículo para analisar." : null;

  function enviar(e: FormEvent) {
    e.preventDefault();
    setTentou(true);
    if (vaga.trim() === "") {
      document.getElementById("vaga")?.focus();
      return;
    }
    if (curriculo.trim() === "") {
      document.getElementById("curriculo")?.focus();
      return;
    }
    void navigate({ to: "/resultado" });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Passos atual={1} />
      <h1 className="mt-6 text-3xl font-bold text-primary">Nova análise</h1>
      <p className="mt-2 text-base text-muted-foreground">
        Cole os dois textos abaixo. Eles ficam salvos apenas neste navegador.
      </p>

      <form onSubmit={enviar} noValidate className="mt-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Campo
            id="vaga"
            rotulo="Descrição completa da vaga"
            ajuda="Copie do site da vaga, com requisitos e diferenciais."
            valor={vaga}
            aoMudar={setVaga}
            erro={erroVaga}
            placeholder="Ex.: Buscamos pessoa desenvolvedora front-end júnior. Requisitos: JavaScript, React, Git…"
          />
          <Campo
            id="curriculo"
            rotulo="Seu currículo atual"
            ajuda="Cole o texto inteiro, com experiências de qualquer área."
            valor={curriculo}
            aoMudar={setCurriculo}
            erro={erroCv}
            placeholder="Ex.: Nome, contatos, resumo, experiência, formação…"
          />
        </div>

        <RegraDeOuro className="mt-6" />

        <Button type="submit" variant="highlight" size="xl" className="mt-6 w-full sm:w-auto">
          Analisar currículo <ArrowRight aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}

function Campo(props: {
  id: string;
  rotulo: string;
  ajuda: string;
  valor: string;
  aoMudar: (v: string) => void;
  erro: string | null;
  placeholder: string;
}) {
  const { id, rotulo, ajuda, valor, aoMudar, erro, placeholder } = props;
  return (
    <div className="min-w-0">
      <Label htmlFor={id} className="text-lg font-semibold text-primary">
        {rotulo} <span className="font-normal text-muted-foreground">(obrigatório)</span>
      </Label>
      <p id={`${id}-ajuda`} className="mt-1 text-sm text-muted-foreground">
        {ajuda}
      </p>
      <Textarea
        id={id}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={placeholder}
        required
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro ${id}-ajuda` : `${id}-ajuda`}
        className={
          "mt-2 min-h-72 bg-card p-4 text-base leading-relaxed md:text-base lg:min-h-96 " +
          (erro ? "border-2 border-destructive" : "")
        }
      />
      <div className="mt-1 flex items-start justify-between gap-3 text-sm">
        {erro ? (
          <p id={`${id}-erro`} role="alert" className="flex items-center gap-1.5 font-semibold text-destructive">
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
            {erro}
          </p>
        ) : (
          <span />
        )}
        <span className="shrink-0 font-mono text-muted-foreground">{valor.length} caracteres</span>
      </div>
    </div>
  );
}
