import { Link } from "react-router";
import type { ProductCardDto } from "../../../shared/schemas/products";
import { buttonClass, Button } from "../../components/Button";
import { NeutralChip } from "../../components/Chip";
import { cx } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { formatMoney } from "../../lib/money";
import { formatRoas } from "../../lib/format-roas";
import { LandingStatusChip } from "./LandingStatusChip";
import { ProductActions } from "./ProductActions";

type ProductCardProps = {
  workspaceId: string;
  product: ProductCardDto;
  canEdit: boolean;
  launching: boolean;
  onUse: (product: ProductCardDto) => void;
};

const money = (minor: number | null, currency: string) =>
  minor === null ? t("catalog.products.noValue") : formatMoney(minor, currency);

function Figure({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-hairline py-2">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className={cx("tabular-nums", tone)}>{value}</dd>
    </div>
  );
}

export function ProductCard({
  workspaceId,
  product,
  canEdit,
  launching,
  onUse,
}: ProductCardProps) {
  const { id, name, currency, priceMinor, costMinor, profitPerSaleMinor } =
    product;
  const editPath = workspacePath(workspaceId, `productos/${id}`);

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-sm transition-colors duration-fast ease-out hover-fine:border-primary">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 break-words text-lg font-semibold">
          <Link to={editPath} className="text-ink hover-fine:underline">
            {name}
          </Link>
        </h2>
        {product.archived ? (
          <NeutralChip>{t("products.archivedBadge")}</NeutralChip>
        ) : (
          <LandingStatusChip status={product.landingStatus} />
        )}
      </div>
      <p title={product.landingUrl} className="truncate text-sm text-ink-muted">
        {product.landingUrl}
      </p>
      <div className="flex flex-col gap-1 rounded-md bg-paper p-3">
        <p className="line-clamp-1 font-medium text-ink">{product.headline}</p>
        <p className="line-clamp-2 text-sm text-ink-muted">
          {product.primaryText}
        </p>
        <div className="pt-1">
          <NeutralChip>{t(`products.cta.${product.cta}`)}</NeutralChip>
        </div>
      </div>
      <dl>
        <Figure
          label={t("catalog.products.price")}
          value={money(priceMinor, currency)}
        />
        <Figure
          label={t("catalog.products.cost")}
          value={money(costMinor, currency)}
        />
        <Figure
          label={t("catalog.products.margin")}
          value={money(profitPerSaleMinor, currency)}
          tone={
            profitPerSaleMinor !== null && profitPerSaleMinor < 0
              ? "text-loss"
              : undefined
          }
        />
        <Figure
          label={t("catalog.products.breakEven")}
          value={
            product.breakEvenRoas === null
              ? t("catalog.products.noValue")
              : formatRoas(product.breakEvenRoas)
          }
        />
      </dl>
      {canEdit && (
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {!product.archived && (
            <Button
              loading={launching}
              loadingLabel={t("common.working")}
              aria-label={`${t("catalog.products.use")} ${name}`}
              onClick={() => onUse(product)}
            >
              {t("catalog.products.use")}
            </Button>
          )}
          <Link
            to={editPath}
            aria-label={`${t("catalog.products.edit")} ${name}`}
            className={buttonClass("secondary")}
          >
            {t("catalog.products.edit")}
          </Link>
          <ProductActions workspaceId={workspaceId} product={product} />
        </div>
      )}
    </li>
  );
}
