import Image from "next/image";

type SearchParams = {
  name?: string;
  status?: string;
  species?: string;
  page?: string;
};

type Character = {
  id: string;
  externalId: number;
  name: string;
  status: string | null;
  species: string | null;
  gender: string | null;
  originName: string | null;
  imageUrl: string | null;
};

type CharactersResponse = {
  data: Character[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type SyncStatusResponse = {
  lastSyncedAt: string | null;
};

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3001/api";

function toQueryString(searchParams: SearchParams) {
  const params = new URLSearchParams();
  if (searchParams.name) params.set("name", searchParams.name);
  if (searchParams.status) params.set("status", searchParams.status);
  if (searchParams.species) params.set("species", searchParams.species);
  if (searchParams.page) params.set("page", searchParams.page);
  return params.toString();
}

async function getCharacters(searchParams: SearchParams) {
  const query = toQueryString(searchParams);
  const url = `${API_BASE_URL}/characters${query ? `?${query}` : ""}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Não foi possível carregar personagens");
  }
  return (await response.json()) as CharactersResponse;
}

async function getSyncStatus() {
  const response = await fetch(`${API_BASE_URL}/sync/status`, { cache: "no-store" });
  if (!response.ok) {
    return { lastSyncedAt: null } as SyncStatusResponse;
  }
  return (await response.json()) as SyncStatusResponse;
}

function formatTimestamp(value: string | null) {
  if (!value) return "Ainda não sincronizado";
  return new Date(value).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "medium",
  });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolvedSearchParams = await searchParams;
  const [characters, syncStatus] = await Promise.all([
    getCharacters(resolvedSearchParams),
    getSyncStatus(),
  ]);

  const currentPage = Number(resolvedSearchParams.page ?? 1);
  const prevPage = Math.max(currentPage - 1, 1);
  const nextPage = Math.min(currentPage + 1, characters.meta.totalPages);

  const prevParams = new URLSearchParams(toQueryString(resolvedSearchParams));
  prevParams.set("page", String(prevPage));
  const nextParams = new URLSearchParams(toQueryString(resolvedSearchParams));
  nextParams.set("page", String(nextPage));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Dashboard - Rick and Morty</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          Último sync: {formatTimestamp(syncStatus.lastSyncedAt)}
        </p>
      </header>

      <section className="mb-6 rounded-md border border-zinc-200 p-4 dark:border-zinc-700">
        <form className="grid gap-3 md:grid-cols-4">
          <input
            name="name"
            defaultValue={resolvedSearchParams.name}
            placeholder="Nome"
            className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600"
          />
          <select
            name="status"
            defaultValue={resolvedSearchParams.status ?? ""}
            className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600"
          >
            <option value="">Todos status</option>
            <option value="Alive">Alive</option>
            <option value="Dead">Dead</option>
            <option value="unknown">unknown</option>
          </select>
          <input
            name="species"
            defaultValue={resolvedSearchParams.species}
            placeholder="Species"
            className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600"
          />
          <button
            type="submit"
            className="rounded-md bg-foreground px-3 py-2 text-background"
          >
            Filtrar
          </button>
        </form>
      </section>

      <section className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-700">
        <table className="min-w-[820px] text-sm md:min-w-full">
          <thead className="bg-zinc-100 dark:bg-zinc-800">
            <tr>
              <th className="px-3 py-2 text-left">Foto</th>
              <th className="px-3 py-2 text-left">Nome</th>
              <th className="px-3 py-2 text-left">Status</th>
              <th className="px-3 py-2 text-left">Species</th>
              <th className="px-3 py-2 text-left">Gênero</th>
              <th className="px-3 py-2 text-left">Origem</th>
            </tr>
          </thead>
          <tbody>
            {characters.data.map((character) => (
              <tr key={character.id} className="border-t border-zinc-200 dark:border-zinc-700">
                <td className="px-3 py-2">
                  {character.imageUrl ? (
                    <Image
                      src={character.imageUrl}
                      alt={character.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-md object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-md bg-zinc-200 dark:bg-zinc-700" />
                  )}
                </td>
                <td className="max-w-[240px] px-3 py-2 break-words whitespace-normal">
                  {character.name}
                </td>
                <td className="px-3 py-2">{character.status ?? "-"}</td>
                <td className="px-3 py-2">{character.species ?? "-"}</td>
                <td className="px-3 py-2">{character.gender ?? "-"}</td>
                <td className="max-w-[260px] px-3 py-2 break-words whitespace-normal">
                  {character.originName ?? "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className="mt-4 flex items-center justify-between text-sm">
        <span>
          Página {characters.meta.page} de {characters.meta.totalPages} ({characters.meta.total} itens)
        </span>
        <div className="flex gap-2">
          <a
            className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600"
            href={`/?${prevParams.toString()}`}
          >
            Anterior
          </a>
          <a
            className="rounded-md border border-zinc-300 px-3 py-2 dark:border-zinc-600"
            href={`/?${nextParams.toString()}`}
          >
            Próxima
          </a>
        </div>
      </footer>
    </main>
  );
}
