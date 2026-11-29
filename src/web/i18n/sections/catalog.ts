export const catalogText = {
  glossary: {
    title: "Glosario",
    intro:
      "Qué significa cada número y cómo se calcula. Los datos de anuncios vienen de Meta; los costos los cargás vos.",
    terms: {
      roas: {
        name: "ROAS",
        definition:
          "Valor de compra dividido el gasto. Un ROAS de 2,00 quiere decir que por cada $1 gastado Meta atribuyó $2 en compras.",
      },
      cpa: {
        name: "CPA",
        definition:
          "Costo por compra: el gasto dividido la cantidad de compras.",
      },
      ctr: {
        name: "CTR",
        definition:
          "Clics dividido impresiones, en porcentaje. Dice cuántas de las personas que vieron el anuncio hicieron clic.",
      },
      cpm: {
        name: "CPM",
        definition:
          "Costo por mil impresiones: el gasto dividido las impresiones, por mil.",
      },
      spend: {
        name: "Gasto",
        definition:
          "Lo que Meta cobró por mostrar tus anuncios en el período, en la moneda de la cuenta.",
      },
      purchases: {
        name: "Compras",
        definition: "Cantidad de compras que Meta atribuye a tus anuncios.",
      },
      purchaseValue: {
        name: "Valor de compra",
        definition:
          "Suma de los importes de esas compras, según lo que informa el píxel a Meta.",
      },
      averageTicket: {
        name: "Ticket promedio",
        definition: "Valor de compra dividido la cantidad de compras.",
      },
      margin: {
        name: "Margen",
        definition:
          "Ganancia dividida ingresos, en porcentaje. Lo calculamos en Contabilidad.",
      },
      commission: {
        name: "Comisión",
        definition:
          "Porcentaje de los ingresos que cargás vos a mano, por ejemplo el de la pasarela de pago. Se descuenta de la ganancia.",
      },
      fixedCosts: {
        name: "Costos fijos",
        definition:
          "Montos mensuales que cargás vos a mano. Se prorratean sobre 30 días según los días del período elegido.",
      },
      noProduct: {
        name: "Sin producto",
        definition:
          "Gasto de campañas que no lanzaste desde acá, así que no sabemos de qué producto son. No tienen costo de producto cargado.",
      },
    },
    thresholds: {
      title: "Umbrales",
      intro:
        "Cada recomendación y cada estado lleva uno de estos cuatro niveles, del mejor al más urgente.",
      ok: "Una campaña o anuncio rinde por encima de tus reglas. El Piloto propone escalar el presupuesto o duplicar.",
      watch:
        "Hay algo para mirar, pero no hace falta actuar ya. Por ejemplo, el acceso a Meta está por vencer.",
      warn: "El ROAS quedó por debajo de lo que definiste en las reglas. El Piloto propone pausar.",
      severe:
        "Gasta y no vende, o hay un error que frena la campaña. Conviene pausar o resolver ahora.",
      rulesHint:
        "Los números exactos de cada nivel son los de las reglas del Piloto, y solo los administradores pueden cambiarlos.",
      rulesLink: "Ver las reglas del Piloto",
    },
  },
  products: {
    use: "Usar",
    edit: "Editar",
    price: "Precio",
    cost: "Costo",
    margin: "Margen por unidad",
    breakEven: "ROAS de equilibrio",
    noValue: "—",
    launchError: "No pudimos crear el lanzamiento. Probá de nuevo.",
  },
  history: {
    filtersLabel: "Filtros de lanzamientos",
    outcomeLabel: "Resultado",
    outcome: {
      all: "Todos",
      ok: "Exitosos",
      failed: "Fallidos",
    },
    searchLabel: "Buscar por campaña o producto",
    searchPlaceholder: "Ej: Verano",
    emptyOk: "Todavía no hay lanzamientos exitosos.",
    emptyFailed: "No hay lanzamientos fallidos. Buena señal.",
    emptySearch:
      "No encontramos lanzamientos con esa búsqueda. Probá con otra parte del nombre.",
  },
};
