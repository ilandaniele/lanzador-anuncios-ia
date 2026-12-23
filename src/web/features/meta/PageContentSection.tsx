import { useState } from "react";
import { Select } from "../../components/Select";
import { t } from "../../i18n/text";
import { PageContentPanel } from "./PageContentPanel";
import { selectablePages } from "./page-options";
import { useAssets } from "./use-meta-connections";

export function PageContentSection({ workspaceId }: { workspaceId: string }) {
  const assets = useAssets(workspaceId);
  const [selectedId, setSelectedId] = useState("");
  const pages = selectablePages(assets.data ?? []);
  const [firstPage] = pages;

  if (!firstPage) return null;

  const current = pages.find(({ id }) => id === selectedId) ?? firstPage;

  return (
    <section
      aria-labelledby="contenido-pagina-titulo"
      className="flex flex-col gap-4"
    >
      <h3 id="contenido-pagina-titulo" className="text-lg font-semibold">
        {t("metaAssets.pageContent.title")}
      </h3>
      <div className="max-w-sm">
        <Select
          label={t("metaAssets.pageContent.pageLabel")}
          value={current.id}
          options={pages.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={(event) => setSelectedId(event.target.value)}
        />
      </div>
      <PageContentPanel workspaceId={workspaceId} assetId={current.id} />
    </section>
  );
}
