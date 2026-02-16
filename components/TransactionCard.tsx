import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { Transaction, Category } from "@/lib/types";

const CATEGORY_ICONS: Record<Category, keyof typeof Ionicons.glyphMap> = {
  Groceries: "cart",
  Transportation: "car",
  Dining: "restaurant",
  Entertainment: "game-controller",
  Healthcare: "medkit",
  Shopping: "bag",
};

interface TransactionCardProps {
  transaction: Transaction;
  onPress: () => void;
}

export default function TransactionCard({
  transaction,
  onPress,
}: TransactionCardProps) {
  const iconName = CATEGORY_ICONS[transaction.category] || "cash";
  const categoryColor =
    Colors.categoryColors[transaction.category] || Colors.primary;

  const absAmount = Math.abs(transaction.amount);
  const formattedAmount = `${transaction.amount < 0 ? "-" : "+"}${"\u20A6"}${absAmount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedDate = new Date(
    transaction.date + "T00:00:00",
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[styles.iconContainer, { backgroundColor: categoryColor + "18" }]}
      >
        <Ionicons name={iconName} size={20} color={categoryColor} />
      </View>
      <View style={styles.details}>
        <Text style={styles.merchant} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.category}>{transaction.category}</Text>
          <View style={styles.dot} />
          <Text style={styles.date}>{formattedDate}</Text>
          {transaction.status === "pending" && (
            <>
              <View style={styles.dot} />
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>Pending</Text>
              </View>
            </>
          )}
        </View>
      </View>
      <Text
        style={[
          styles.amount,
          { color: transaction.amount < 0 ? Colors.text : Colors.accent },
        ]}
      >
        {formattedAmount}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    gap: 12,
  },
  pressed: {
    backgroundColor: Colors.surfaceSecondary,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  details: {
    flex: 1,
    gap: 3,
  },
  merchant: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    fontFamily: "DMSans_600SemiBold",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  category: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textTertiary,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
  },
  amount: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
  pendingBadge: {
    backgroundColor: Colors.warning + "20",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  pendingText: {
    fontSize: 11,
    color: Colors.warning,
    fontWeight: "600",
    fontFamily: "DMSans_600SemiBold",
  },
});
