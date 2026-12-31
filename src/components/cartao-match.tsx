import { Progress } from "@/components/ui/progress";

export function CartaoMatch({
  percentual,
  encontradas,
  total,
  rotulo = "Match com a vaga",
}: {
  percentual: number;
  encontradas: number;
  total: number;
  rotulo?: string;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
      <p className="rounded-xl bg-highlight px-4 py-3 text-center text-highlight-foreground">
        <span className="block font-mono text-4xl font-bold leading-none sm:text-5xl">{percentual}%</span>
        <span className="mt-1 block text-xs font-semibold uppercase tracking-wide">de match</span>
      </p>
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{rotulo}</p>
        <p className="mt-1 text-base text-foreground">
          <strong className="font-semibold">
            {encontradas} de {total}
          </strong>{" "}
          termos de tecnologia da vaga aparecem no currículo.
        </p>
        <Progress
          value={percentual}
          aria-label={`${percentual}% de match`}
          className="mt-3 h-3 bg-muted"
        />
      </div>
    </div>
  );
}
