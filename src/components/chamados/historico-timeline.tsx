import { formatDate } from "@/lib/utils";

type HistoricoItem = {
  id: string;
  acao: string;
  detalhes: string | null;
  createdAt: Date | string;
  autor: { name: string } | null;
};

export function HistoricoTimeline({ items }: { items: HistoricoItem[] }) {
  if (!items.length) {
    return (
      <p className="text-sm text-slate-500">Nenhuma ação registrada ainda.</p>
    );
  }

  return (
    <ol className="relative space-y-0 border-l-2 border-esbaam-green/30 pl-6">
      {items.map((item) => (
        <li key={item.id} className="mb-6 ml-0">
          <span className="absolute -left-[9px] mt-1.5 h-4 w-4 rounded-full border-2 border-white bg-esbaam-green" />
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-800">{item.acao}</p>
              <time className="text-xs text-slate-500">
                {formatDate(item.createdAt)}
              </time>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              por {item.autor?.name || "Sistema"}
            </p>
            {item.detalhes && (
              <p className="mt-2 text-sm text-slate-700">{item.detalhes}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
