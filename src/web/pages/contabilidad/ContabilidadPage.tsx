import { pageTitleClass } from "../../components/classes";
import { useParams, useSearchParams } from "react-router";
import { RANGE_PRESETS } from "../../../shared/insight-range";
import { SegmentedControl } from "../../components/SegmentedControl";
import { ToastProvider } from "../../components/Toast";
import { Balance } from "../../features/accounting/Balance";
import { SettingsSection } from "../../features/accounting/SettingsSection";
import { t } from "../../i18n/es-AR";

const RANGE_PARAM = "range";
const DEFAULT_RANGE_PRESET = "last_7d";
const FALLBACK_CURRENCY = "ARS";

const rangeOptions = RANGE_PRESETS.map((value) => ({
  value,
  label: t(`metrics.ranges.${value}`),
}));

export default function ContabilidadPage() {
  const { workspaceId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const range =
    RANGE_PRESETS.find((preset) => preset === params.get(RANGE_PARAM)) ??
    DEFAULT_RANGE_PRESET;

  return (
    <ToastProvider>
      <section
        aria-labelledby="contabilidad-titulo"
        className="flex flex-col gap-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 id="contabilidad-titulo" className={pageTitleClass}>
            {t("accounting.title")}
          </h1>
          <SegmentedControl
            legend={t("accounting.range")}
            options={rangeOptions}
            value={range}
            onChange={(next) =>
              setParams(
                (current) => {
                  const updated = new URLSearchParams(current);
                  updated.set(RANGE_PARAM, next);
                  return updated;
                },
                { replace: true },
              )
            }
          />
        </div>
        <Balance workspaceId={workspaceId} range={range} />
        <SettingsSection
          workspaceId={workspaceId}
          defaultCurrency={FALLBACK_CURRENCY}
        />
      </section>
    </ToastProvider>
  );
}
