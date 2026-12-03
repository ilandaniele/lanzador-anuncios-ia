export const FALLBACK_REPLY =
  "No pude terminar el pedido. Probá de nuevo con más detalle.";

const isRawJson = (text: string): boolean => {
  if (!/^[[{]/.test(text)) return false;
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

export function finalReply(text: string): string {
  const reply = text.trim();
  return reply === "" || isRawJson(reply) ? FALLBACK_REPLY : reply;
}
