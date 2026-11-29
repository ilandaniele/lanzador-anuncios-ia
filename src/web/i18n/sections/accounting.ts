export const accountingText = {
  title: "Contabilidad",
  range: "Período",
  loadError: "No pudimos armar el balance. Probá de nuevo.",
  stale:
    "Mostramos los últimos datos guardados de Meta. Pueden estar algo atrasados.",
  empty:
    "Todavía no hay balance para armar. Los ingresos salen de las compras que reporta Meta y los costos los cargás vos, más abajo.",
  daysOne: "Balance de 1 día",
  daysMany: "días de balance",
  ledger: {
    revenue: "Ingresos (compras en Meta)",
    spend: "Gasto en Meta",
    productCost: "Costo de productos",
    commission: "Comisiones",
    fixedCosts: "Costos fijos",
    profit: "Ganancia",
    loss: "Pérdida",
    margin: "Margen",
    ticket: "Ticket promedio",
  },
  uncostedOne: "1 compra sin costo cargado.",
  uncostedMany: "compras sin costo cargado.",
  uncostedLink: "Cargá el costo en Productos.",
  settings: {
    title: "Costos manuales",
    intro:
      "Meta informa los ingresos. Cargá acá lo que Meta no sabe: la comisión que pagás y tus costos fijos del mes, que se reparten por día sobre 30 días.",
    loadError: "No pudimos cargar tus costos. Probá de nuevo.",
    commission: "Comisión sobre ingresos (%)",
    commissionHint:
      "Pasarela de pago o marketplace, por ejemplo. Con dos decimales: 3,50.",
    commissionInvalid: "Ingresá un porcentaje entre 0 y 100.",
    fixedTitle: "Costos fijos por mes",
    fixedEmpty:
      "Todavía no cargaste costos fijos. Sumá alquiler, herramientas o sueldos para ver tu ganancia real.",
    fixedLabel: "Concepto",
    fixedLabelInvalid: "Poné un nombre al costo.",
    fixedAmount: "Monto por mes",
    fixedAmountInvalid: "Ingresá un monto.",
    fixedCurrency: "Moneda",
    add: "Agregar costo fijo",
    remove: "Quitar",
    save: "Guardar costos",
    saved: "Costos guardados.",
    saveError:
      "No pudimos guardar los costos. Revisá los datos y probá de nuevo.",
    readOnly: "Solo los administradores pueden editar estos costos.",
    perMonth: "por mes",
    commissionNone: "Sin comisión cargada.",
  },
};
