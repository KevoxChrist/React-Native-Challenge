import { useState, useEffect } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Expense = {
  id: string;
  description: string;
  amount: string;
  category: string;
  date: string;
};

const CATEGORIES = ["Food", "Transport", "Entertainment", "Bills", "Other"];
const STORAGE_KEY = "@expenses";
const YELLOW_PRIMARY = "#E6D435"; // 10% dimmer than #FFEB3B
const YELLOW_LIGHT = "#E6DC8D"; // 10% dimmer than #FFF59D

export default function Index() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Food");
  const [customCategory, setCustomCategory] = useState("");

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setExpenses(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load expenses:", error);
    }
  };

  const saveExpenses = async (newExpenses: Expense[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newExpenses));
      setExpenses(newExpenses);
    } catch (error) {
      console.error("Failed to save expenses:", error);
    }
  };

  const addExpense = () => {
    if (!description.trim() || !amount.trim()) return;
    if (selectedCategory === "Other" && !customCategory.trim()) return;

    const finalCategory = selectedCategory === "Other" ? customCategory.trim() : selectedCategory;

    const newExpense: Expense = {
      id: Date.now().toString(),
      description: description.trim(),
      amount: amount.trim(),
      category: finalCategory,
      date: new Date().toLocaleDateString(),
    };

    const updatedExpenses = [newExpense, ...expenses];
    saveExpenses(updatedExpenses);
    setDescription("");
    setAmount("");
    setCustomCategory("");
  };

  const deleteExpense = (id: string) => {
    const updatedExpenses = expenses.filter((expense) => expense.id !== id);
    saveExpenses(updatedExpenses);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Track a Spend</Text>
        <Text style={styles.subtitle}>Track your daily spending</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="What did you buy?"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Amount</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categories}>
              {CATEGORIES.map((category) => (
                <Pressable
                  key={category}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category && styles.categoryButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === category && styles.categoryTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {selectedCategory === "Other" && (
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.input}
                value={customCategory}
                onChangeText={setCustomCategory}
                placeholder="Enter custom category"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          )}

          <Pressable style={styles.addButton} onPress={addExpense}>
            <Text style={styles.addButtonText}>Add Expense</Text>
          </Pressable>
        </View>

        <View style={styles.expensesSection}>
          <Text style={styles.sectionTitle}>Recent</Text>
          {expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No expenses yet</Text>
              <Text style={styles.emptySubtext}>Add your first expense above</Text>
            </View>
          ) : (
            expenses.map((item) => (
              <View key={item.id} style={styles.expenseItem}>
                <View style={styles.expenseLeft}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category}</Text>
                  </View>
                  <View style={styles.expenseDetails}>
                    <Text style={styles.expenseDescription}>{item.description}</Text>
                    <Text style={styles.expenseDate}>{item.date}</Text>
                  </View>
                </View>
                <View style={styles.expenseRight}>
                  <Text style={styles.expenseAmount}>${item.amount}</Text>
                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => deleteExpense(item.id)}
                  >
                    <Text style={styles.deleteButtonText}>×</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  header: {
    backgroundColor: "#000000",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: YELLOW_PRIMARY,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: YELLOW_PRIMARY,
    letterSpacing: -0.5,
    textShadowColor: YELLOW_PRIMARY,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 15,
    color: YELLOW_LIGHT,
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  form: {
    backgroundColor: "#1A1A1A",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
    shadowColor: YELLOW_PRIMARY,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    color: YELLOW_PRIMARY,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#0A0A0A",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#FFFFFF",
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0A0A0A",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
    borderRadius: 12,
    paddingLeft: 16,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "600",
    color: YELLOW_PRIMARY,
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    padding: 16,
    paddingLeft: 8,
    fontSize: 16,
    color: "#FFFFFF",
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "#0A0A0A",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
  },
  categoryButtonActive: {
    backgroundColor: YELLOW_PRIMARY,
    borderColor: YELLOW_PRIMARY,
    shadowColor: YELLOW_PRIMARY,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryText: {
    color: YELLOW_PRIMARY,
    fontSize: 14,
    fontWeight: "600",
  },
  categoryTextActive: {
    color: "#000000",
  },
  addButton: {
    backgroundColor: YELLOW_PRIMARY,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
    shadowColor: YELLOW_PRIMARY,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  addButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  expensesSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: YELLOW_PRIMARY,
    marginBottom: 12,
    textShadowColor: YELLOW_PRIMARY,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  emptyState: {
    backgroundColor: "#1A1A1A",
    padding: 40,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: YELLOW_PRIMARY,
  },
  emptySubtext: {
    fontSize: 14,
    color: YELLOW_LIGHT,
    marginTop: 4,
  },
  expenseItem: {
    backgroundColor: "#1A1A1A",
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
    shadowColor: YELLOW_PRIMARY,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  expenseLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  categoryBadge: {
    backgroundColor: YELLOW_PRIMARY,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000000",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  expenseDate: {
    fontSize: 13,
    color: YELLOW_LIGHT,
  },
  expenseRight: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 12,
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: YELLOW_PRIMARY,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: YELLOW_PRIMARY,
  },
  deleteButtonText: {
    color: YELLOW_PRIMARY,
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 20,
  },
});
