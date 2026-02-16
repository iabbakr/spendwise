import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import Colors from "@/constants/colors";
import { useTransactionsStore } from "@/lib/transactions-store";
import { CATEGORIES, Category, TransactionStatus } from "@/lib/types";

export default function AddTransactionScreen() {
  const insets = useSafeAreaInsets();
  const addTransaction = useTransactionsStore((s) => s.addTransaction);

  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!amount.trim()) {
      newErrors.amount = "Amount is required";
    } else if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      newErrors.amount = "Enter a valid positive amount";
    }

    if (!merchant.trim()) {
      newErrors.merchant = "Merchant name is required";
    }

    if (!category) {
      newErrors.category = "Select a category";
    }

    if (!date.trim()) {
      newErrors.date = "Date is required";
    } else {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        newErrors.date = "Use YYYY-MM-DD format";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [amount, merchant, category, date]);

  const handleSubmit = useCallback(() => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    addTransaction({
      amount: -Math.abs(parseFloat(amount)),
      merchant: merchant.trim(),
      category: category!,
      date,
      status: "completed" as TransactionStatus,
      note: note.trim() || undefined,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Alert.alert("Success", "Transaction added successfully", [
      {
        text: "OK",
        onPress: () => {
          setAmount("");
          setMerchant("");
          setCategory(null);
          setDate(new Date().toISOString().split("T")[0]);
          setNote("");
          setErrors({});
          router.push("/(tabs)");
        },
      },
    ]);
  }, [validate, addTransaction, amount, merchant, category, date, note]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>New Transaction</Text>
      </View>

      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 100 },
        ]}
        bottomOffset={60}
      >
        <View style={styles.amountSection}>
          <Text style={styles.currencySign}>{"\u20A6"}</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={(text) => {
              setAmount(text.replace(/[^0-9.]/g, ""));
              if (errors.amount) {
                setErrors((prev) => ({ ...prev, amount: "" }));
              }
            }}
            placeholder="0.00"
            placeholderTextColor={Colors.textTertiary}
            keyboardType="decimal-pad"
            returnKeyType="next"
          />
        </View>
        {errors.amount ? (
          <Text style={styles.errorText}>{errors.amount}</Text>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Merchant</Text>
          <View
            style={[
              styles.inputContainer,
              errors.merchant ? styles.inputError : null,
            ]}
          >
            <Ionicons
              name="storefront-outline"
              size={20}
              color={Colors.textTertiary}
            />
            <TextInput
              style={styles.textInput}
              value={merchant}
              onChangeText={(text) => {
                setMerchant(text);
                if (errors.merchant) {
                  setErrors((prev) => ({ ...prev, merchant: "" }));
                }
              }}
              placeholder="e.g. Shoprite"
              placeholderTextColor={Colors.textTertiary}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>
          {errors.merchant ? (
            <Text style={styles.errorText}>{errors.merchant}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              const catColor = Colors.categoryColors[cat] || Colors.primary;
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCategory(cat);
                    if (errors.category) {
                      setErrors((prev) => ({ ...prev, category: "" }));
                    }
                  }}
                  style={[
                    styles.categoryItem,
                    isSelected && {
                      backgroundColor: catColor + "18",
                      borderColor: catColor,
                    },
                  ]}
                >
                  <Ionicons
                    name={getCategoryIcon(cat)}
                    size={20}
                    color={isSelected ? catColor : Colors.textTertiary}
                  />
                  <Text
                    style={[
                      styles.categoryItemText,
                      isSelected && { color: catColor, fontWeight: "600" },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.category ? (
            <Text style={styles.errorText}>{errors.category}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Date</Text>
          <View
            style={[
              styles.inputContainer,
              errors.date ? styles.inputError : null,
            ]}
          >
            <Ionicons
              name="calendar-outline"
              size={20}
              color={Colors.textTertiary}
            />
            <TextInput
              style={styles.textInput}
              value={date}
              onChangeText={(text) => {
                setDate(text);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: "" }));
                }
              }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.textTertiary}
              keyboardType={Platform.OS === "web" ? "default" : "numbers-and-punctuation"}
              returnKeyType="next"
            />
          </View>
          {errors.date ? (
            <Text style={styles.errorText}>{errors.date}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>
            Note{" "}
            <Text style={styles.optionalLabel}>(optional)</Text>
          </Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="document-text-outline"
              size={20}
              color={Colors.textTertiary}
            />
            <TextInput
              style={styles.textInput}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor={Colors.textTertiary}
              autoCapitalize="sentences"
              returnKeyType="done"
            />
          </View>
        </View>

        <Pressable
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.submitButtonPressed,
          ]}
        >
          <Ionicons name="checkmark" size={22} color={Colors.textInverse} />
          <Text style={styles.submitText}>Add Transaction</Text>
        </Pressable>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

function getCategoryIcon(cat: Category): keyof typeof Ionicons.glyphMap {
  const icons: Record<Category, keyof typeof Ionicons.glyphMap> = {
    Groceries: "cart",
    Transportation: "car",
    Dining: "restaurant",
    Entertainment: "game-controller",
    Healthcare: "medkit",
    Shopping: "bag",
  };
  return icons[cat] || "cash";
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text,
    fontFamily: "DMSans_700Bold",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  amountSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 4,
  },
  currencySign: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.textTertiary,
    fontFamily: "DMSans_700Bold",
  },
  amountInput: {
    fontSize: 48,
    fontWeight: "700",
    color: Colors.text,
    fontFamily: "DMSans_700Bold",
    minWidth: 120,
    textAlign: "center",
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
    fontFamily: "DMSans_600SemiBold",
  },
  optionalLabel: {
    fontWeight: "400",
    color: Colors.textTertiary,
    fontFamily: "DMSans_400Regular",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    fontFamily: "DMSans_400Regular",
    height: "100%",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    width: "48%" as any,
  },
  categoryItemText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "DMSans_400Regular",
  },
  errorText: {
    fontSize: 13,
    color: Colors.danger,
    fontFamily: "DMSans_400Regular",
    marginTop: -4,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 54,
    gap: 8,
    marginTop: 8,
  },
  submitButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  submitText: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.textInverse,
    fontFamily: "DMSans_600SemiBold",
  },
});
