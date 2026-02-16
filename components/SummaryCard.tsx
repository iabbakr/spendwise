import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface SummaryCardProps {
  totalSpent: number;
  transactionCount: number;
}

export default function SummaryCard({
  totalSpent,
  transactionCount,
}: SummaryCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.iconBg}>
          <Ionicons name="wallet" size={20} color={Colors.textInverse} />
        </View>
        <Text style={styles.label}>Total Spent</Text>
      </View>
      <Text style={styles.amount}>{"\u20A6"}{totalSpent.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
      <Text style={styles.count}>
        {transactionCount} transaction{transactionCount !== 1 ? "s" : ""}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
    gap: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "DMSans_500Medium",
  },
  amount: {
    fontSize: 34,
    fontWeight: "700",
    color: Colors.textInverse,
    fontFamily: "DMSans_700Bold",
  },
  count: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    fontFamily: "DMSans_400Regular",
  },
});
