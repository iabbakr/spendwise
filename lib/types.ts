export type TransactionStatus = "completed" | "pending" | "failed";

export type Category =
  | "Groceries"
  | "Transportation"
  | "Dining"
  | "Entertainment"
  | "Healthcare"
  | "Shopping";

export const CATEGORIES: Category[] = [
  "Groceries",
  "Transportation",
  "Dining",
  "Entertainment",
  "Healthcare",
  "Shopping",
];

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  category: Category;
  date: string;
  status: TransactionStatus;
  note?: string;
}
