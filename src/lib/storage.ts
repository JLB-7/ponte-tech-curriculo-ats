import { useCallback, useEffect, useState } from "react";

export const CHAVES = {
  vaga: "pontetech.vaga",
  curriculo: "pontetech.curriculo",
  versao: "pontetech.versaoAts",
} as const;

export function ler(chave: string): string {
  try {
    return window.localStorage.getItem(chave) ?? "";
  } catch {
    return "";
  }
}

export function gravar(chave: string, valor: string): void {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // Navegador sem armazenamento disponível: o texto fica só na tela.
  }
}

/** Texto salvo apenas neste navegador. `pronto` indica que a leitura inicial terminou. */
export function useTextoSalvo(chave: string): [string, (v: string) => void, boolean] {
  const [valor, setValor] = useState("");
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    setValor(ler(chave));
    setPronto(true);
  }, [chave]);
  const atualizar = useCallback(
    (v: string) => {
      setValor(v);
      gravar(chave, v);
    },
    [chave],
  );
  return [valor, atualizar, pronto];
}
