import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useTransactionsStore } from "@/lib/transactions-store";
import { Category } from "@/lib/types";

const CATEGORY_ICONS: Record<Category, keyof typeof Ionicons.glyphMap> = {
  Groceries: "cart",
  Transportation: "car",
  Dining: "restaurant",
  Entertainment: "game-controller",
  Healthcare: "medkit",
  Shopping: "bag",
};

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const getTransaction = useTransactionsStore((s) => s.getTransaction);

  const transaction = getTransaction(id);

  if (!transaction) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.screen, { paddingTop: insets.top }]}>
          <View style={styles.topBar}>
            <Pressable onPress={() => router.back()} hitSlop={12}>
              <Ionicons name="chevron-back" size={28} color={Colors.primary} />
            </Pressable>
          </View>
          <View style={styles.notFound}>
            <Ionicons
              name="alert-circle-outline"
              size={48}
              color={Colors.textTertiary}
            />
            <Text style={styles.notFoundText}>Transaction not found</Text>
          </View>
        </View>
      </>
    );
  }

  const iconName = CATEGORY_ICONS[transaction.category] || "cash";
  const categoryColor =
    Colors.categoryColors[transaction.category] || Colors.primary;
  const absAmount = Math.abs(transaction.amount);
  const formattedAmount = `${"\u20A6"}${absAmount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedDate = new Date(
    transaction.date + "T00:00:00",
  ).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isExpense = transaction.amount < 0;
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.screen, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="chevron-back" size={28} color={Colors.primary} />
          </Pressable>
          <Text style={styles.topBarTitle}>Details</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroSection}>
            <View
              style={[
                styles.heroIcon,
                { backgroundColor: categoryColor + "18" },
              ]}
            >
              <Ionicons name={iconName} size={32} color={categoryColor} />
            </View>
            <Text style={styles.merchantName}>{transaction.merchant}</Text>
            <View style={styles.categoryBadge}>
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: categoryColor },
                ]}
              />
              <Text style={styles.categoryBadgeText}>
                {transaction.category}
              </Text>
            </View>
          </View>

          <View style={styles.amountCard}>
            <Text style={styles.amountLabel}>
              {isExpense ? "Amount Spent" : "Amount Received"}
            </Text>
            <Text
              style={[
                styles.amountValue,
                { color: isExpense ? Colors.danger : Colors.accent },
              ]}
            >
              {isExpense ? "-" : "+"}
              {formattedAmount}
            </Text>
          </View>

          <View style={styles.detailsCard}>
            <DetailRow
              icon="calendar-outline"
              label="Date"
              value={formattedDate}
            />
            <View style={styles.detailSeparator} />
            <DetailRow
              icon="checkmark-circle-outline"
              label="Status"
              value={transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
              valueColor={
                transaction.status === "completed"
                  ? Colors.accent
                  : transaction.status === "pending"
                    ? Colors.warning
                    : Colors.danger
              }
            />
            <View style={styles.detailSeparator} />
            <DetailRow
              icon="pricetag-outline"
              label="Category"
              value={transaction.category}
              valueColor={categoryColor}
            />
            <View style={styles.detailSeparator} />
            <DetailRow
              icon="finger-print-outline"
              label="Transaction ID"
              value={`#${transaction.id}`}
            />
            {transaction.note && (
              <>
                <View style={styles.detailSeparator} />
                <DetailRow
                  icon="document-text-outline"
                  label="Note"
                  value={transaction.note}
                />
              </>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

function DetailRow({
  icon,
  label,
  value,
  valueColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLeft}>
        <Ionicons name={icon} size={20} color={Colors.textTertiary} />
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <Text
        style={[
          styles.detailValue,
          valueColor ? { color: valueColor } : null,
        ]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
    fontFamily: "DMSans_600SemiBold",
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  heroSection: {
    alignItems: "center",
    gap: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  merchantName: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    fontFamily: "DMSans_700Bold",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "DMSans_500Medium",
  },
  amountCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  amountLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
  },
  amountValue: {
    fontSize: 36,
    fontWeight: "700",
    fontFamily: "DMSans_700Bold",
  },
  detailsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  detailLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "500",
    color: Colors.text,
    textAlign: "right",
    fontFamily: "DMSans_500Medium",
    flexShrink: 1,
    maxWidth: "50%",
  },
  detailSeparator: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginHorizontal: 16,
  },
  notFound: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 17,
    color: Colors.textSecondary,
    fontFamily: "DMSans_500Medium",
  },
});
