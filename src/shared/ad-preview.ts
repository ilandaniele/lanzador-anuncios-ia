export const PREVIEW_HOSTS = [
  "facebook.com",
  "www.facebook.com",
  "business.facebook.com",
];

export function isTrustedPreviewSrc(src: string): boolean {
  const url = URL.parse(src);
  return (
    url?.protocol === "https:" &&
    PREVIEW_HOSTS.includes(url.hostname) &&
    !url.username &&
    !url.password &&
    !url.port
  );
}
