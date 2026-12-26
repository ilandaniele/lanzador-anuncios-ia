import { renderEmail, type EmailContent } from "./layout";

interface MagicLinkEmailInput {
  linkOrigin: string;
  token: string;
}

export const magicLinkUrl = (linkOrigin: string, token: string) =>
  `${linkOrigin}/ingresar/confirmar#t=${token}`;

export const buildMagicLinkEmail = ({
  linkOrigin,
  token,
}: MagicLinkEmailInput): EmailContent =>
  renderEmail({
    subject: "Confirmá tu email para usar Lanzador",
    heading: "Confirmá tu email",
    paragraphs: [
      "Recibís este mensaje porque alguien escribió esta dirección en la pantalla de ingreso de Lanzador, la app para crear y seguir anuncios de Meta.",
      "Si fuiste vos, confirmá tu email para continuar. El enlace vence en 15 minutos y sirve una sola vez.",
    ],
    action: {
      label: "Confirmar email",
      url: magicLinkUrl(linkOrigin, token),
    },
    note: "Si no fuiste vos, no hace falta que hagas nada: sin el enlace nadie puede entrar.",
  });
