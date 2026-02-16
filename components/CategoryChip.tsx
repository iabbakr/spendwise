import React from "react";
import { Text, StyleSheet, Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface CategoryChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  color?: string;
}

export default function CategoryChip({
  label,
  isSelected,
  onPress,
  color,
}: CategoryChipProps) {
  const chipColor = color || Colors.primary;

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.chip,
        isSelected
          ? { backgroundColor: chipColor, borderColor: chipColor }
          : { backgroundColor: Colors.surface, borderColor: Colors.border },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: isSelected ? Colors.textInverse : Colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    fontFamily: "DMSans_500Medium",
  },
});
