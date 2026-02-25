import fs from 'fs';
import path from 'path';

const DATA_PATH = path.join(__dirname, '..', 'data', 'funds_data.json');

export interface FundRecord {
  name: string;
  strategies: string[];
  geographies: string[];
  currency: string;
  fundSize: number;
  vintage: number;
  managers: string[];
  description: string;
}

export interface Fund extends FundRecord {
  id: number;
}

export function readFundsRaw(): FundRecord[] {
  const data = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(data) as FundRecord[];
}

export function readFunds(): Fund[] {
  const records = readFundsRaw();
  return records.map((record, index) => ({ ...record, id: index }));
}

export function writeFunds(records: FundRecord[]): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(records, null, 2), 'utf-8');
}

export function getFundById(id: number): Fund | null {
  const funds = readFunds();
  if (id < 0 || id >= funds.length) return null;
  return funds[id];
}

export function updateFund(id: number, updates: Partial<FundRecord>): Fund | null {
  const records = readFundsRaw();
  if (id < 0 || id >= records.length) return null;
  records[id] = { ...records[id], ...updates };
  writeFunds(records);
  return { ...records[id], id };
}

export function deleteFund(id: number): boolean {
  const records = readFundsRaw();
  if (id < 0 || id >= records.length) return false;
  records.splice(id, 1);
  writeFunds(records);
  return true;
}
