import { useEffect, useState } from "react";
import { LAUNCH_OUTCOMES } from "../../../shared/schemas/launch";
import { ToggleChip } from "../../components/Chip";
import { Input } from "../../components/TextField";
import { t } from "../../i18n/es-AR";
import { useDebouncedValue } from "../../lib/use-debounced-value";
import type { LaunchFilters as Filters } from "./use-history";

const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_MAX_LENGTH = 120;

type LaunchFiltersProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

const outcomeChips = [
  { value: "", label: t("catalog.history.outcome.all") },
  ...LAUNCH_OUTCOMES.map((outcome) => ({
    value: outcome,
    label: t(`catalog.history.outcome.${outcome}`),
  })),
] as const;

export function LaunchFilters({ filters, onChange }: LaunchFiltersProps) {
  const [search, setSearch] = useState(filters.q);
  const debouncedQ = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedQ !== filters.q) onChange({ ...filters, q: debouncedQ });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a settled search should write the URL
  }, [debouncedQ]);

  return (
    <div
      role="group"
      aria-label={t("catalog.history.filtersLabel")}
      className="mb-4 flex flex-wrap items-end gap-4"
    >
      <div
        role="group"
        aria-label={t("catalog.history.outcomeLabel")}
        className="flex flex-wrap gap-2"
      >
        {outcomeChips.map(({ value, label }) => (
          <ToggleChip
            key={value}
            pressed={filters.outcome === value}
            onToggle={(pressed) =>
              onChange({ ...filters, outcome: pressed ? value : "" })
            }
          >
            {label}
          </ToggleChip>
        ))}
      </div>
      <div className="w-full max-w-sm">
        <Input
          type="search"
          label={t("catalog.history.searchLabel")}
          placeholder={t("catalog.history.searchPlaceholder")}
          maxLength={SEARCH_MAX_LENGTH}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
    </div>
  );
}
