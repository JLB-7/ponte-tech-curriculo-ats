import { SKILLS, type Skill } from "./skills";

/** Minúsculas e sem acento, mantendo o mesmo comprimento do texto original. */
export function normalizar(texto: string): string {
  let out = "";
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charAt(i);
    const n = c.normalize("NFD").charAt(0).toLowerCase();
    out += n.length === 1 ? n : " ";
  }
  return out;
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

type Matcher = { skill: Skill; re: RegExp; tamanho: number };

// Sinônimos mais longos primeiro: "React Native" não conta como "React".
const MATCHERS: Matcher[] = SKILLS.flatMap((skill) =>
  skill.aliases.map((alias) => {
    const corpo = escapar(alias).replace(/ /g, "[\\s-]+");
    const antes = alias.startsWith(".") ? "[^a-z0-9]" : "[^a-z0-9+#.]";
    return {
      skill,
      tamanho: alias.length,
      re: new RegExp(`(^|${antes})(${corpo})(?=$|[^a-z0-9+#])`, "g"),
    };
  }),
).sort((a, b) => b.tamanho - a.tamanho);

export type TermoDetectado = { label: string; escritoComo: string[]; posicao: number };

/** Encontra no texto apenas termos do dicionário de tecnologia. */
export function detectarTermos(texto: string): TermoDetectado[] {
  let trabalho = normalizar(texto);
  const achados = new Map<string, TermoDetectado>();
  for (const m of MATCHERS) {
    trabalho = trabalho.replace(m.re, (_tudo, pre: string, hit: string, offset: number) => {
      const inicio = offset + pre.length;
      const escrito = texto.slice(inicio, inicio + hit.length).trim();
      const atual = achados.get(m.skill.label);
      if (atual) {
        atual.posicao = Math.min(atual.posicao, inicio);
        if (!atual.escritoComo.some((e) => normalizar(e) === normalizar(escrito))) {
          atual.escritoComo.push(escrito);
        }
      } else {
        achados.set(m.skill.label, { label: m.skill.label, escritoComo: [escrito], posicao: inicio });
      }
      return pre + " ".repeat(hit.length);
    });
  }
  return [...achados.values()].sort((a, b) => a.posicao - b.posicao);
}

export type Analise = {
  totalVaga: number;
  encontradas: TermoDetectado[];
  ausentes: TermoDetectado[];
  /** Termos do currículo que a vaga não pede. */
  extras: TermoDetectado[];
  /** null quando a vaga não tem nenhum termo do dicionário. */
  percentual: number | null;
  sugestoes: string[];
};

/** Regra: encontradas ÷ termos de tecnologia da vaga × 100, arredondado. */
export function analisar(vaga: string, curriculo: string): Analise {
  const termosVaga = detectarTermos(vaga);
  const termosCv = detectarTermos(curriculo);
  const cvPorLabel = new Map(termosCv.map((t) => [t.label, t]));
  const labelsVaga = new Set(termosVaga.map((t) => t.label));

  const encontradas = termosVaga.filter((t) => cvPorLabel.has(t.label));
  const ausentes = termosVaga.filter((t) => !cvPorLabel.has(t.label));
  const extras = termosCv.filter((t) => !labelsVaga.has(t.label));
  const totalVaga = termosVaga.length;
  const percentual = totalVaga === 0 ? null : Math.round((encontradas.length / totalVaga) * 100);

  const sugestoes: string[] = [];

  for (const t of encontradas) {
    const noCv = cvPorLabel.get(t.label);
    if (!noCv) continue;
    const formasCv = new Set(noCv.escritoComo.map(normalizar));
    const formaVaga = t.escritoComo[0];
    if (formaVaga && !t.escritoComo.some((e) => formasCv.has(normalizar(e)))) {
      sugestoes.push(
        `A vaga escreve "${formaVaga}" e o seu currículo usa "${noCv.escritoComo[0] ?? t.label}". É a mesma competência: use também a grafia da vaga para facilitar a leitura do ATS.`,
      );
    }
  }

  if (ausentes.length > 0) {
    sugestoes.push(
      `Termos da vaga que não aparecem no seu currículo: ${ausentes.map((t) => t.label).join(", ")}. Se você já usou algum deles de verdade (em trabalho, curso ou projeto pessoal), escreva o termo com clareza. Se nunca usou, não adicione: trate como ponto de estudo.`,
    );
  }

  const secoes = separarSecoes(curriculo);
  if (encontradas.length > 0 && !secoes.blocos.has("competencias")) {
    sugestoes.push(
      'Seu currículo não tem uma seção de competências identificável. Crie uma seção com o título "Competências" e liste ali as tecnologias que você já citou no texto.',
    );
  }
  if (!secoes.blocos.has("experiencia")) {
    sugestoes.push(
      'Não encontramos uma seção com o título "Experiência". Títulos claros ajudam o ATS a entender o currículo. Experiências de outras áreas contam: descreva o que você fez de verdade.',
    );
  }
  if (!secoes.blocos.has("formacao")) {
    sugestoes.push(
      'Não encontramos uma seção com o título "Formação". Se você tem cursos ou graduação, agrupe-os sob esse título.',
    );
  }
  if (!/\d+\s*(%|mil|k\b|horas|h\b|pessoas|clientes|projetos|usuarios|meses|anos)/.test(normalizar(curriculo))) {
    sugestoes.push(
      "Seu currículo quase não traz números. Se você tem resultados reais e mensuráveis (prazos, volumes, quantidade de pessoas atendidas), inclua-os. Não estime nem invente valores.",
    );
  }
  if (!/(github\.com|linkedin\.com|gitlab\.com|https?:\/\/|www\.)/.test(normalizar(curriculo))) {
    sugestoes.push(
      "Não encontramos links no currículo. Se você tem LinkedIn, GitHub ou portfólio com projetos seus, inclua o endereço por extenso.",
    );
  }
  const palavras = curriculo.trim().split(/\s+/).filter(Boolean).length;
  if (palavras < 120) {
    sugestoes.push(
      `Seu currículo tem ${palavras} palavras, o que é bem curto. Descreva melhor o que você realmente fez em cada experiência, curso ou projeto.`,
    );
  }

  return { totalVaga, encontradas, ausentes, extras, percentual, sugestoes };
}

// ---------- Versão ATS organizada ----------

export type ChaveSecao =
  | "resumo"
  | "competencias"
  | "experiencia"
  | "formacao"
  | "projetos"
  | "cursos"
  | "idiomas";

const TITULOS: ReadonlyArray<readonly [ChaveSecao, RegExp, string]> = [
  ["resumo", /^(resumo( profissional)?|objetivo( profissional)?|sobre( mim)?|perfil( profissional)?|apresentacao|summary)$/, "RESUMO"],
  ["competencias", /^(competencias( tecnicas)?|habilidades( tecnicas)?|skills|hard skills|tecnologias|conhecimentos( tecnicos)?|ferramentas|stack)$/, "COMPETÊNCIAS"],
  ["experiencia", /^(experiencias?( profissional| profissionais)?|historico profissional|atuacao profissional|trajetoria profissional|experience)$/, "EXPERIÊNCIA"],
  ["formacao", /^(formacao( academica)?|educacao|escolaridade|education)$/, "FORMAÇÃO"],
  ["projetos", /^(projetos( pessoais)?|portfolio)$/, "PROJETOS"],
  ["cursos", /^(cursos( e certificacoes)?|certificacoes|certificados|cursos complementares|formacao complementar)$/, "CURSOS E CERTIFICAÇÕES"],
  ["idiomas", /^(idiomas|linguas)$/, "IDIOMAS"],
];

export const TITULOS_PRINCIPAIS = ["RESUMO", "COMPETÊNCIAS", "EXPERIÊNCIA", "FORMAÇÃO"] as const;

function chaveDoTitulo(linha: string): ChaveSecao | null {
  const limpa = normalizar(linha)
    .replace(/^[\s#*\-_=•]+/, "")
    .replace(/[\s:*\-_=]+$/, "");
  if (limpa.length === 0 || limpa.length > 45) return null;
  for (const [chave, re] of TITULOS) if (re.test(limpa)) return chave;
  return null;
}

function limparLinha(linha: string): string {
  return linha
    .replace(/\t/g, " ")
    .replace(/^\s*[•●▪■◦·*–—➤➔►>]\s*/, "- ")
    .replace(/ {2,}/g, " ")
    .trimEnd();
}

function aparar(linhas: string[]): string[] {
  const out: string[] = [];
  for (const l of linhas) {
    if (l.trim() === "" && (out.length === 0 || out[out.length - 1] === "")) continue;
    out.push(l.trim() === "" ? "" : l);
  }
  while (out.length > 0 && out[out.length - 1] === "") out.pop();
  return out;
}

export function separarSecoes(curriculo: string): {
  cabecalho: string[];
  blocos: Map<ChaveSecao, string[]>;
  semSecao: string[];
} {
  const linhas = curriculo.replace(/\r/g, "").split("\n").map(limparLinha);
  const blocos = new Map<ChaveSecao, string[]>();
  const antes: string[] = [];
  let atual: ChaveSecao | null = null;
  for (const linha of linhas) {
    const chave = chaveDoTitulo(linha);
    if (chave) {
      atual = chave;
      if (!blocos.has(chave)) blocos.set(chave, []);
      continue;
    }
    if (atual) blocos.get(atual)?.push(linha);
    else antes.push(linha);
  }
  for (const [k, v] of blocos) blocos.set(k, aparar(v));

  const inicio = aparar(antes);
  if (blocos.size > 0) return { cabecalho: inicio, blocos, semSecao: [] };

  // Sem títulos reconhecidos: o primeiro parágrafo (até 4 linhas) vira cabeçalho.
  const fim = inicio.findIndex((l) => l === "");
  const corte = Math.min(fim === -1 ? inicio.length : fim, 4);
  return { cabecalho: inicio.slice(0, corte), blocos, semSecao: aparar(inicio.slice(corte)) };
}

export const MARCA_PENDENTE = "[Não encontramos";

export type VersaoAts = { texto: string; avisos: string[] };

/** Reorganiza o texto da própria pessoa em seções claras, sem acrescentar conteúdo. */
export function montarVersaoAts(curriculo: string, vaga: string): VersaoAts {
  const { cabecalho, blocos, semSecao } = separarSecoes(curriculo);
  const avisos: string[] = [];
  const partes: string[] = [];

  if (cabecalho.length > 0) partes.push(cabecalho.join("\n"));

  // Competências: só as que já existem no currículo; as pedidas pela vaga vêm primeiro.
  const doCv = detectarTermos(curriculo);
  const pedidas = new Set(detectarTermos(vaga).map((t) => t.label));
  const ordenadas = [
    ...doCv.filter((t) => pedidas.has(t.label)),
    ...doCv.filter((t) => !pedidas.has(t.label)),
  ].map((t) => t.label);

  const resumo = blocos.get("resumo") ?? [];
  partes.push(
    "RESUMO\n" +
      (resumo.length > 0
        ? resumo.join("\n")
        : `${MARCA_PENDENTE} um resumo no seu texto. Escreva aqui 2 a 3 linhas com as suas palavras ou apague esta seção.]`),
  );
  if (resumo.length === 0) avisos.push("Resumo não encontrado no seu texto: escreva com as suas palavras ou apague a seção.");

  const originais = (blocos.get("competencias") ?? []).filter((linha) => {
    // Descarta linhas que só repetem termos já listados acima.
    let resto = normalizar(linha);
    for (const m of MATCHERS) resto = resto.replace(m.re, (_t, pre: string, hit: string) => pre + " ".repeat(hit.length));
    return /[a-z]{3,}/.test(resto.replace(/\b(e|and|de|com|em|basico|intermediario|avancado)\b/g, " ")) || linha === "";
  });
  const linhasComp = [...(ordenadas.length > 0 ? [ordenadas.join(", ")] : []), ...aparar(originais)];
  partes.push(
    "COMPETÊNCIAS\n" +
      (linhasComp.length > 0
        ? linhasComp.join("\n")
        : `${MARCA_PENDENTE} competências de tecnologia no seu texto. Liste aqui apenas o que você realmente sabe ou apague esta seção.]`),
  );
  if (linhasComp.length === 0) avisos.push("Nenhuma competência de tecnologia encontrada no seu texto.");

  const experiencia = [...(blocos.get("experiencia") ?? [])];
  if (semSecao.length > 0) {
    experiencia.push(...semSecao);
    avisos.push(
      "Seu currículo não tinha títulos de seção reconhecíveis. Colocamos todo o conteúdo em Experiência: mova para Formação ou Resumo o que for de lá.",
    );
  }
  partes.push(
    "EXPERIÊNCIA\n" +
      (experiencia.length > 0
        ? experiencia.join("\n")
        : `${MARCA_PENDENTE} experiências no seu texto. Descreva o que você realmente fez, mesmo em outra área, ou apague esta seção.]`),
  );
  if (experiencia.length === 0) avisos.push("Experiência não encontrada no seu texto.");

  const formacao = blocos.get("formacao") ?? [];
  partes.push(
    "FORMAÇÃO\n" +
      (formacao.length > 0
        ? formacao.join("\n")
        : `${MARCA_PENDENTE} formação no seu texto. Informe cursos e graduações reais ou apague esta seção.]`),
  );
  if (formacao.length === 0 && semSecao.length === 0) avisos.push("Formação não encontrada no seu texto.");

  for (const [chave, , titulo] of TITULOS) {
    if (chave === "projetos" || chave === "cursos" || chave === "idiomas") {
      const bloco = blocos.get(chave);
      if (bloco && bloco.length > 0) partes.push(`${titulo}\n${bloco.join("\n")}`);
    }
  }

  return { texto: partes.join("\n\n"), avisos };
}

export type ItemChecklist = { titulo: string; ok: boolean; detalhe: string };

/** Checklist ATS calculado sobre o texto que está na tela. */
export function checklistAts(texto: string): ItemChecklist[] {
  const temTabela = /\t|\|.*\||[┌┬┐├┼┤└┴┘│─]/.test(texto);
  const temImagem = /!\[[^\]]*\]\(|<img|\.(png|jpe?g|gif|svg)\b/i.test(texto);
  const duasColunas = texto.split("\n").filter((l) => /\S {4,}\S/.test(l)).length >= 3;
  const linhas = new Set(texto.split("\n").map((l) => l.trim()));
  const faltando = TITULOS_PRINCIPAIS.filter((t) => !linhas.has(t));
  const pendente = texto.includes(MARCA_PENDENTE);
  return [
    {
      titulo: "Sem tabelas",
      ok: !temTabela,
      detalhe: temTabela ? "Há tabulações ou barras verticais no texto. Troque por linhas simples." : "Texto corrido, sem tabelas.",
    },
    {
      titulo: "Sem imagens",
      ok: !temImagem,
      detalhe: temImagem ? "Há referência a imagem no texto. Remova." : "O PDF é gerado só com texto.",
    },
    {
      titulo: "Sem duas colunas",
      ok: !duasColunas,
      detalhe: duasColunas ? "Há linhas com grandes espaços, o que parece coluna. Use uma informação por linha." : "O PDF sai em coluna única.",
    },
    {
      titulo: "Títulos de seção claros",
      ok: faltando.length === 0,
      detalhe: faltando.length === 0 ? "Resumo, Competências, Experiência e Formação identificados." : `Faltando: ${faltando.join(", ")}.`,
    },
    {
      titulo: "Sem trechos pendentes",
      ok: !pendente,
      detalhe: pendente ? "Ainda há avisos entre colchetes. Preencha com informação real ou apague antes de enviar." : "Nenhum aviso entre colchetes no texto.",
    },
  ];
}
