import type { TodayAccountDto } from "../../../shared/schemas/today";

export type StationGroup = {
  businessName: string | null;
  accounts: TodayAccountDto[];
};

export function groupStations(accounts: TodayAccountDto[]): StationGroup[] {
  const groups = new Map<string | null, TodayAccountDto[]>();
  for (const account of accounts) {
    groups.set(account.businessName, [
      ...(groups.get(account.businessName) ?? []),
      account,
    ]);
  }
  return [...groups]
    .map(([businessName, members]) => ({ businessName, accounts: members }))
    .sort((a, b) => {
      if (a.businessName === null) return 1;
      if (b.businessName === null) return -1;
      return a.businessName.localeCompare(b.businessName, "es");
    });
}
