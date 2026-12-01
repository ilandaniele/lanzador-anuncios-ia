import { cx, focusRing } from "../components/classes";
import { Icon, type IconName } from "../components/Icon";
import { t } from "../i18n/es-AR";
import { resolveTheme, useTheme } from "./use-theme";

const iconClass =
  "col-start-1 row-start-1 size-[18px] transition-[opacity,transform,filter] duration-base ease-out";

function ThemeIcon({ name, visible }: { name: IconName; visible: boolean }) {
  return (
    <Icon
      name={name}
      className={cx(
        iconClass,
        visible
          ? "scale-100 opacity-100 blur-none"
          : "scale-50 opacity-0 blur-[2px]",
      )}
    />
  );
}

export function ThemeToggle() {
  const [choice, setChoice] = useTheme();
  const isDark = resolveTheme(choice) === "dark";

  return (
    <button
      type="button"
      onClick={() => setChoice(isDark ? "light" : "dark")}
      aria-label={t(isDark ? "layout.themeToLight" : "layout.themeToDark")}
      title={t(isDark ? "layout.themeToLight" : "layout.themeToDark")}
      className={`text-ink-muted hover-fine:bg-surface-sunken hover-fine:text-ink grid size-10 shrink-0 place-items-center rounded-sm transition-[background-color,color,transform] duration-fast ease-out active:scale-[0.94] ${focusRing}`}
    >
      <ThemeIcon name="sun" visible={!isDark} />
      <ThemeIcon name="moon" visible={isDark} />
    </button>
  );
}
