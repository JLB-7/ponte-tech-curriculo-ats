import type { jsPDF as JsPDF } from "jspdf";

type Construtor = typeof JsPDF;

// As fontes padrão do PDF cobrem Latin-1; troca o que fica fora disso.
function sanear(texto: string): string {
  return texto
    .replace(/[“”„]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/[•●▪■◦·]/g, "-")
    .replace(/…/g, "...")
    .replace(/\u00a0/g, " ")
    .replace(/[^\n\x20-\x7e\xa1-\xff]/g, "");
}

const ehTitulo = (linha: string) =>
  linha.length <= 40 && /[A-ZÀ-Ý]{3,}/.test(linha) && linha === linha.toUpperCase() && !/[.,;@]/.test(linha);

/** PDF só de texto, coluna única, sem imagens nem tabelas. */
export function gerarPdf(Ctor: Construtor, texto: string): Blob {
  const doc = new Ctor({ unit: "mm", format: "a4" });
  const margem = 18;
  const largura = doc.internal.pageSize.getWidth() - margem * 2;
  const limite = doc.internal.pageSize.getHeight() - margem;
  let y = margem;
  let primeira = true;

  for (const bruta of sanear(texto).split("\n")) {
    const linha = bruta.trimEnd();
    if (linha.trim() === "") {
      y += 3;
      continue;
    }
    const titulo = ehTitulo(linha.trim());
    const tamanho = primeira ? 16 : titulo ? 12 : 11;
    doc.setFont("helvetica", primeira || titulo ? "bold" : "normal");
    doc.setFontSize(tamanho);
    const altura = tamanho * 0.3528 * 1.4;
    if (titulo && !primeira) y += 2;
    for (const parte of doc.splitTextToSize(linha, largura) as string[]) {
      if (y + altura > limite) {
        doc.addPage();
        y = margem;
      }
      y += altura;
      doc.text(parte, margem, y - altura * 0.25);
    }
    primeira = false;
  }
  return doc.output("blob");
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function entregarArquivo(blob: Blob, nome: string) {
  const arquivo = new File([blob], nome, { type: blob.type });
  const toque = window.matchMedia("(pointer: coarse)").matches;
  if (toque && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: nome });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  baixarBlob(blob, nome);
}
