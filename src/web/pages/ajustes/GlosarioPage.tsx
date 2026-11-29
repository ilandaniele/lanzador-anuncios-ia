import { Link, useParams } from "react-router";
import { AlertGrade, GRADES } from "../../components/AlertGrade";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { RULES_TAB_ID } from "../piloto/tabs";

const TERMS = [
  "roas",
  "cpa",
  "ctr",
  "cpm",
  "spend",
  "purchases",
  "purchaseValue",
  "averageTicket",
  "margin",
  "commission",
  "fixedCosts",
  "noProduct",
] as const;

const rowClass = "border-t border-hairline py-3";

export default function GlosarioPage() {
  const { workspaceId = "" } = useParams();
  const rulesPath = `${workspacePath(workspaceId, "piloto")}?tab=${RULES_TAB_ID}`;

  return (
    <section aria-labelledby="glosario-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="glosario-titulo" className="text-xl font-semibold">
          {t("catalog.glossary.title")}
        </h2>
        <p className="text-ink-muted">{t("catalog.glossary.intro")}</p>
      </div>
      <dl>
        {TERMS.map((term) => (
          <div key={term} className={rowClass}>
            <dt className="font-semibold">
              {t(`catalog.glossary.terms.${term}.name`)}
            </dt>
            <dd className="mt-1 max-w-prose text-ink-muted">
              {t(`catalog.glossary.terms.${term}.definition`)}
            </dd>
          </div>
        ))}
      </dl>
      <section
        aria-labelledby="umbrales-titulo"
        className="flex flex-col gap-3"
      >
        <h3 id="umbrales-titulo" className="text-lg font-semibold">
          {t("catalog.glossary.thresholds.title")}
        </h3>
        <p className="max-w-prose text-ink-muted">
          {t("catalog.glossary.thresholds.intro")}
        </p>
        <dl>
          {GRADES.map((grade) => (
            <div key={grade} className={rowClass}>
              <dt>
                <AlertGrade grade={grade} />
              </dt>
              <dd className="mt-1 max-w-prose text-ink-muted">
                {t(`catalog.glossary.thresholds.${grade}`)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="max-w-prose text-ink-muted">
          {t("catalog.glossary.thresholds.rulesHint")}
        </p>
        <Link to={rulesPath} className="text-primary underline">
          {t("catalog.glossary.thresholds.rulesLink")}
        </Link>
      </section>
    </section>
  );
}
