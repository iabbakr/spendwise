import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useTransactionsStore, useTotalSpent } from "@/lib/transactions-store";
import { CATEGORIES, Category } from "@/lib/types";
import TransactionCard from "@/components/TransactionCard";
import CategoryChip from "@/components/CategoryChip";
import SearchBar from "@/components/SearchBar";
import SummaryCard from "@/components/SummaryCard";

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const transactions = useTransactionsStore((s) => s.transactions);
  const isLoading = useTransactionsStore((s) => s.isLoading);
  const refreshTransactions = useTransactionsStore((s) => s.refreshTransactions);
  const totalSpent = useTotalSpent();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);

  const filteredTransactions = useMemo(() => {
    let result = transactions;
    if (selectedCategory) {
      result = result.filter((t) => t.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((t) =>
        t.merchant.toLowerCase().includes(q),
      );
    }
    return result;
  }, [transactions, selectedCategory, searchQuery]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshTransactions();
    setRefreshing(false);
  }, [refreshTransactions]);

  const handleCategoryPress = useCallback(
    (cat: Category) => {
      setSelectedCategory((prev) => (prev === cat ? null : cat));
    },
    [],
  );

  const handleTransactionPress = useCallback((id: string) => {
    router.push({
      pathname: "/transaction/[id]",
      params: { id },
    });
  }, []);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top + webTopInset }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const ListHeader = (
    <View style={styles.headerContent}>
      <SummaryCard
        totalSpent={totalSpent}
        transactionCount={transactions.length}
      />

      <View style={styles.searchSection}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
      </View>

      <FlatList
        horizontal
        data={["All", ...CATEGORIES] as const}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipList}
        renderItem={({ item }) => (
          <CategoryChip
            label={item}
            isSelected={
              item === "All" ? selectedCategory === null : selectedCategory === item
            }
            onPress={() =>
              item === "All"
                ? setSelectedCategory(null)
                : handleCategoryPress(item as Category)
            }
            color={
              item === "All"
                ? Colors.primary
                : Colors.categoryColors[item]
            }
          />
        )}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {selectedCategory || "All"} Transactions
        </Text>
        <Text style={styles.sectionCount}>
          {filteredTransactions.length}
        </Text>
      </View>
    </View>
  );

  const EmptyList = (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="receipt-outline"
        size={48}
        color={Colors.textTertiary}
      />
      <Text style={styles.emptyTitle}>No transactions found</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? `No results for "${searchQuery}"`
          : "Try adjusting your filters"}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionCard
            transaction={item}
            onPress={() => handleTransactionPress(item.id)}
          />
        )}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={EmptyList}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
    paddingBottom: 4,
  },
  searchSection: {
    gap: 12,
  },
  chipList: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    fontFamily: "DMSans_600SemiBold",
  },
  sectionCount: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  listContent: {
    flexGrow: 1,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 72,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.textSecondary,
    fontFamily: "DMSans_600SemiBold",
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textTertiary,
    fontFamily: "DMSans_400Regular",
  },
});
