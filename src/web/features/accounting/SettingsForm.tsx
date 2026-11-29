import { useState, type FormEvent } from "react";
import {
  FIXED_COSTS_MAX,
  type AccountingSettingsDto,
} from "../../../shared/schemas/accounting";
import { Button } from "../../components/Button";
import { Input } from "../../components/TextField";
import { useToast } from "../../components/Toast";
import { t } from "../../i18n/es-AR";
import { FixedCostFields } from "./FixedCostFields";
import {
  emptyFixedCost,
  hasChanges,
  isValid,
  toDraft,
  toRequest,
  validate,
  type FixedCostDraft,
  type SettingsDraft,
} from "./settings-draft";
import { useSaveAccountingSettings } from "./use-accounting";

type SettingsFormProps = {
  workspaceId: string;
  initial: AccountingSettingsDto;
  defaultCurrency: string;
};

export function SettingsForm({
  workspaceId,
  initial,
  defaultCurrency,
}: SettingsFormProps) {
  const [draft, setDraft] = useState<SettingsDraft>(() => toDraft(initial));
  const [submitted, setSubmitted] = useState(false);
  const save = useSaveAccountingSettings(workspaceId);
  const { notify } = useToast();
  const errors = validate(draft);
  const visibleErrors = submitted ? errors : { fixedCosts: {} };
  const changed = hasChanges(initial, draft);

  const updateCost = (key: string, patch: Partial<FixedCostDraft>) =>
    setDraft((current) => ({
      ...current,
      fixedCosts: current.fixedCosts.map((cost) =>
        cost.key === key ? { ...cost, ...patch } : cost,
      ),
    }));

  const removeCost = (key: string) =>
    setDraft((current) => ({
      ...current,
      fixedCosts: current.fixedCosts.filter((cost) => cost.key !== key),
    }));

  const addCost = () =>
    setDraft((current) => ({
      ...current,
      fixedCosts: [...current.fixedCosts, emptyFixedCost(defaultCurrency)],
    }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!changed || !isValid(errors)) return;
    save.mutate(toRequest(draft), {
      onSuccess: () => {
        setSubmitted(false);
        notify({ tone: "success", message: t("accounting.settings.saved") });
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-6">
      <div className="max-w-xs">
        <Input
          label={t("accounting.settings.commission")}
          hint={t("accounting.settings.commissionHint")}
          inputMode="decimal"
          autoComplete="off"
          value={draft.commission}
          error={visibleErrors.commission}
          onChange={(event) =>
            setDraft({ ...draft, commission: event.target.value })
          }
        />
      </div>
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 text-lg font-semibold">
          {t("accounting.settings.fixedTitle")}
        </legend>
        {draft.fixedCosts.length === 0 && (
          <p className="max-w-prose text-ink-muted">
            {t("accounting.settings.fixedEmpty")}
          </p>
        )}
        <ul className="flex flex-col gap-4">
          {draft.fixedCosts.map((cost) => (
            <FixedCostFields
              key={cost.key}
              cost={cost}
              errors={visibleErrors.fixedCosts[cost.key]}
              onChange={(patch) => updateCost(cost.key, patch)}
              onRemove={() => removeCost(cost.key)}
            />
          ))}
        </ul>
        <div>
          <Button
            variant="secondary"
            disabled={draft.fixedCosts.length >= FIXED_COSTS_MAX}
            onClick={addCost}
          >
            {t("accounting.settings.add")}
          </Button>
        </div>
      </fieldset>
      {save.isError && (
        <p role="alert" className="rounded-sm bg-loss-soft p-3 text-loss">
          {t("accounting.settings.saveError")}
        </p>
      )}
      {changed && (
        <div className="sticky bottom-0 -mx-4 border-t border-hairline bg-paper p-4">
          <Button
            type="submit"
            loading={save.isPending}
            loadingLabel={t("common.working")}
          >
            {t("accounting.settings.save")}
          </Button>
        </div>
      )}
    </form>
  );
}
