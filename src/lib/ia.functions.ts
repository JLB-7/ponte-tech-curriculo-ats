import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { reescreverCurriculo } from "./ia.server";

const entrada = z.object({
  textoAtual: z.string().trim().min(1).max(20000),
  original: z.string().trim().min(1).max(20000),
});

export const iaDisponivel = createServerFn({ method: "GET" }).handler(async () => ({
  disponivel: Boolean(process.env["LOVABLE_API_KEY"]),
}));

export const melhorarTexto = createServerFn({ method: "POST" })
  .inputValidator((d) => entrada.parse(d))
  .handler(async ({ data }) => reescreverCurriculo(data));
