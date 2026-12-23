import { Link } from "react-router";
import { buttonClass } from "../../components/Button";
import { FullPageMessage } from "../../components/FullPageMessage";
import { t } from "../../i18n/text";

export default function NotFoundPage() {
  return (
    <FullPageMessage>
      <h1 className="text-xl font-semibold">{t("notFound.title")}</h1>
      <p>{t("notFound.body")}</p>
      <Link to="/" className={buttonClass("secondary")}>
        {t("notFound.home")}
      </Link>
    </FullPageMessage>
  );
}
