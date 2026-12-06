import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { Budget } from "@/lib/services/budget";
import FormSheetModal from "./FormSheetModal";
import { useUpsertBudgetMutation } from "@/hooks/mutations/useBudgetMutations";
import { Controller, useForm } from "react-hook-form";
import { MonthlyBudgetFormValues } from "@/lib/schemas/budget";
import { COLORS } from "@/constants/theme";

export default function BudgetModal({
  visible,
  budget,
  onClose,
  onSaved,
}: {
  visible: boolean;
  budget: Budget | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");

  const { mutateAsync: upsertBudget, isPending: saving } =
    useUpsertBudgetMutation();

  const {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<MonthlyBudgetFormValues>({
    mode: "onBlur",
    defaultValues: {
      monthlyBalance: "",
    },
  });

  const handleSave = async ({ monthlyBalance }: MonthlyBudgetFormValues) => {
    const parsedAmount = parseFloat(monthlyBalance.replace(/,/g, ""));

    if (!parsedAmount || parsedAmount < 0) {
      setError("Enter a valid monthly budget.");
      return;
    }
    setError("")

    try{
        await upsertBudget(parsedAmount)
        onSaved()

    }catch(err){
      console.error("Error saving buget:",err)
      setError("Something went wrong.Please try again later")
    }
  };

  return (
    <FormSheetModal
      visible={visible}
      title={budget ? "Edit monthly budget" : "Set Monthly Budget"}
      onClose={onClose}
    >
      <Text className="text-brand-bg text-xs font-medium mb-1.5">
        Monthly budget
      </Text>
      <View>
        <Controller
          control={control}
          name="monthlyBalance"
          render={({ field: { value, onChange } }) => {
            return (
              <TextInput
                placeholder="e.g. 50000"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="numeric"
                returnKeyType="done"
                value={value}
                onChangeText={(v) => {
                  onChange(v);
                }}
                autoFocus
                className="bg-white border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-5 text-sm text-brand-bg"
              />
            );
          }}
        />
      </View>

      {formErrors.monthlyBalance && (
        <Text className="text-brand-coral text-xs mb-4">
          {formErrors.monthlyBalance.message}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => handleSubmit(handleSave)()}
        disabled={saving}
        className="bg-brand-bg rounded-xl py-4 items-center"
        activeOpacity={0.85}
      >
        <Text className="text-white text-sm font-semibold">
          {saving ? "Saving…" : "Get started"}
        </Text>
      </TouchableOpacity>
         {error ? (
                  <Text className="text-brand-coral text-xs mb-4">{error}</Text>
                ) : null}
    </FormSheetModal>
  );
}
