import { cx } from "../../components/classes";

type PageImageProps = { url: string | null; alt: string; className: string };

export function PageImage({ url, alt, className }: PageImageProps) {
  const base = cx("shrink-0 bg-surface-sunken", className);
  return url ? (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cx(base, "object-cover")}
    />
  ) : (
    <div aria-hidden="true" className={base} />
  );
}
