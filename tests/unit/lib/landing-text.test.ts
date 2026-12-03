import { describe, expect, it } from "vitest";
import { extractLandingText } from "../../../src/api/lib/landing-text";

const page = `<!doctype html>
<html>
<head>
  <title>  Zapatillas &amp; Co | Tienda </title>
  <meta name="description" content="Zapatillas livianas para correr">
  <meta property="og:title" content='Zapatillas "Aire"'>
  <meta property="og:description" content="Comodidad todo el día">
  <meta property="product:price:amount" content="45000">
  <meta property="product:price:currency" content="ARS">
  <style>.hero { color: red }</style>
  <script>window.secret = "no";</script>
</head>
<body>
  <header>Envío gratis&nbsp;en el día</header>
  <noscript>Activá JavaScript</noscript>
  <svg><text>icono</text></svg>
  <!-- comentario oculto -->
  <h1>Zapatillas   Aire</h1>
  <p>Livianas &lt;y&gt; resistentes &#233;</p>
  <script type="application/ld+json">{"@type":"Product"}</script>
</body>
</html>`;

describe("extractLandingText", () => {
  it("reads title, meta tags and price", () => {
    expect(extractLandingText(page)).toMatchObject({
      title: "Zapatillas & Co | Tienda",
      metaDescription: "Zapatillas livianas para correr",
      ogTitle: 'Zapatillas "Aire"',
      ogDescription: "Comodidad todo el día",
      price: "45000 ARS",
    });
  });

  it("keeps only visible text with collapsed whitespace", () => {
    expect(extractLandingText(page).bodyText).toBe(
      "Envío gratis en el día Zapatillas Aire Livianas <y> resistentes é",
    );
  });

  it("returns nulls when nothing is present", () => {
    expect(extractLandingText("<p>Hola</p>")).toEqual({
      title: null,
      metaDescription: null,
      ogTitle: null,
      ogDescription: null,
      price: null,
      bodyText: "Hola",
    });
  });

  it("prefers the first meta tag and falls back to og price", () => {
    const html = `<meta name="description" content="uno"><meta name="description" content="dos"><meta property="og:price:amount" content="10">`;
    expect(extractLandingText(html)).toMatchObject({
      metaDescription: "uno",
      price: "10",
    });
  });

  it("truncates the visible text", () => {
    const html = `<body>${"palabra ".repeat(2000)}</body>`;
    expect(extractLandingText(html).bodyText).toHaveLength(6000);
  });

  it("ignores unknown entities and invalid code points", () => {
    expect(extractLandingText("<p>&foo; &#0; &#x110000;</p>").bodyText).toBe(
      "&foo; &#0; &#x110000;",
    );
  });
});
