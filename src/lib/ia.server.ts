import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

export type ResultadoIa =
  | { ok: true; texto: string }
  | { ok: false; motivo: "creditos" | "limite" | "indisponivel"; mensagem: string };

const INSTRUCOES = `Você reescreve currículos em português brasileiro para leitura por sistemas ATS.
Regra absoluta: fidelidade total ao currículo original. Nunca invente nem acrescente cargo, empresa, competência, tecnologia, ferramenta, curso, data, número ou resultado que não esteja no texto original. Não exagere níveis de experiência. Se uma informação não existe, deixe de fora.
O que você pode fazer: melhorar clareza, gramática e concisão; usar verbos de ação; padronizar marcadores com "- "; reorganizar frases da própria pessoa.
Formato: texto simples, sem markdown, sem tabelas, sem colunas, sem emojis. Mantenha o cabeçalho com nome e contatos como está. Mantenha os títulos de seção em maiúsculas, um por linha: RESUMO, COMPETÊNCIAS, EXPERIÊNCIA, FORMAÇÃO, e outros que já existirem. Em COMPETÊNCIAS liste somente o que consta no currículo original.
Trechos entre colchetes que começam com "[Não encontramos" são avisos: mantenha-os exatamente como estão, sem preencher.
Responda apenas com o currículo reescrito, sem comentários.`;

export async function reescreverCurriculo(entrada: {
  textoAtual: string;
  original: string;
}): Promise<ResultadoIa> {
  if (!process.env["LOVABLE_API_KEY"]) {
    return { ok: false, motivo: "indisponivel", mensagem: "A IA não está configurada neste app." };
  }
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCOES,
      input: `CURRÍCULO ORIGINAL (única fonte de fatos):\n"""\n${entrada.original}\n"""\n\nVERSÃO ORGANIZADA A REESCREVER:\n"""\n${entrada.textoAtual}\n"""`,
    });
    let texto = "";
    let completo = false;
    for await (const evento of stream) {
      if (evento.type === "response.output_text.delta") texto += evento.delta;
      else if (evento.type === "response.completed") completo = true;
    }
    texto = texto.trim();
    if (!completo || texto.length === 0) {
      return {
        ok: false,
        motivo: "indisponivel",
        mensagem: "A IA não concluiu a reescrita. Sua versão organizada foi mantida.",
      };
    }
    return { ok: true, texto };
  } catch (erro) {
    if (erro instanceof GatewayError) {
      console.error("Falha na IA", erro.code, erro.httpStatus, erro.ids);
      if (erro.code === "payment_required") {
        return {
          ok: false,
          motivo: "creditos",
          mensagem: "A IA está sem créditos no momento. Sua versão organizada foi mantida e você pode exportá-la normalmente.",
        };
      }
      if (erro.code === "rate_limited") {
        return {
          ok: false,
          motivo: "limite",
          mensagem: "A IA está recebendo muitos pedidos agora. Aguarde um pouco e tente novamente. Sua versão organizada foi mantida.",
        };
      }
    } else {
      console.error("Falha na IA", erro);
    }
    return {
      ok: false,
      motivo: "indisponivel",
      mensagem: "A IA falhou desta vez. Sua versão organizada foi mantida e você pode exportá-la normalmente.",
    };
  }
}
