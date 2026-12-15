export const ACCOUNT_STATUS_REASONS: Record<number, string> = {
  2: "está deshabilitada por Meta",
  3: "tiene un pago pendiente con Meta",
  7: "está en revisión de riesgo de Meta",
  8: "tiene un saldo pendiente de liquidar",
  9: "está en período de gracia por un pago",
  100: "está por cerrarse",
  101: "está cerrada",
  202: "está cerrada",
};

export const accountProblemText = (name: string, accountStatus: number) =>
  `La cuenta ${name} ${ACCOUNT_STATUS_REASONS[accountStatus] ?? `tiene problemas (estado ${accountStatus})`}`;
