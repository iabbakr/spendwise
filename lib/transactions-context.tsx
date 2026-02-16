import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Transaction, Category } from "./types";
import { MOCK_TRANSACTIONS } from "./mock-data";

const STORAGE_KEY = "spendwise_transactions";

interface TransactionsContextValue {
  transactions: Transaction[];
  isLoading: boolean;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  getTransaction: (id: string) => Transaction | undefined;
  refreshTransactions: () => Promise<void>;
  totalSpent: number;
  categoryTotals: Record<string, number>;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTransactions = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setTransactions(JSON.parse(stored));
      } else {
        setTransactions(MOCK_TRANSACTIONS);
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(MOCK_TRANSACTIONS),
        );
      }
    } catch {
      setTransactions(MOCK_TRANSACTIONS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const addTransaction = useCallback(
    (tx: Omit<Transaction, "id">) => {
      const newTx: Transaction = {
        ...tx,
        id:
          Date.now().toString() + Math.random().toString(36).substr(2, 9),
      };
      const updated = [newTx, ...transactions];
      setTransactions(updated);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    },
    [transactions],
  );

  const getTransaction = useCallback(
    (id: string) => transactions.find((t) => t.id === id),
    [transactions],
  );

  const refreshTransactions = useCallback(async () => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    await loadTransactions();
  }, [loadTransactions]);

  const totalSpent = useMemo(
    () =>
      transactions.reduce(
        (sum, t) => sum + Math.abs(t.amount),
        0,
      ),
    [transactions],
  );

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    transactions.forEach((t) => {
      totals[t.category] =
        (totals[t.category] || 0) + Math.abs(t.amount);
    });
    return totals;
  }, [transactions]);

  const value = useMemo(
    () => ({
      transactions,
      isLoading,
      addTransaction,
      getTransaction,
      refreshTransactions,
      totalSpent,
      categoryTotals,
    }),
    [
      transactions,
      isLoading,
      addTransaction,
      getTransaction,
      refreshTransactions,
      totalSpent,
      categoryTotals,
    ],
  );

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error(
      "useTransactions must be used within TransactionsProvider",
    );
  }
  return context;
}
