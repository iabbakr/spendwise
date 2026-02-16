import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Transaction, Category } from "./types";
import { MOCK_TRANSACTIONS } from "./mock-data";

const STORAGE_KEY = "spendwise_transactions";

interface TransactionsState {
  transactions: Transaction[];
  isLoading: boolean;

  loadTransactions: () => Promise<void>;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  getTransaction: (id: string) => Transaction | undefined;
  refreshTransactions: () => Promise<void>;
}

export const useTransactionsStore = create<TransactionsState>((set, get) => ({
  transactions: [],
  isLoading: true,

  loadTransactions: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        set({ transactions: JSON.parse(stored), isLoading: false });
      } else {
        set({ transactions: MOCK_TRANSACTIONS, isLoading: false });
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(MOCK_TRANSACTIONS),
        );
      }
    } catch {
      set({ transactions: MOCK_TRANSACTIONS, isLoading: false });
    }
  },

  addTransaction: async (tx) => { 
  const newTx: Transaction = {
    ...tx,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
  };
  const updated = [newTx, ...get().transactions];
  set({ transactions: updated });
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save transaction", e);
  }
},

  getTransaction: (id) => {
    return get().transactions.find((t) => t.id === id);
  },

  refreshTransactions: async () => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 800));
    await get().loadTransactions();
  },
}));

export function useTotalSpent() {
  return useTransactionsStore((state) =>
    state.transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0),
  );
}

export function useCategoryTotals() {
  return useTransactionsStore((state) => {
    const totals: Record<string, number> = {};
    state.transactions.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Math.abs(t.amount);
    });
    return totals;
  });
}
