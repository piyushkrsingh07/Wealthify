import { View, Text, Button, KeyboardAvoidingView, Platform, Image, TextInput, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useClerk, useUser } from '@clerk/expo';
import { router, useRouter } from "expo-router";
import { Controller, useForm } from 'react-hook-form';
import { OnboardingFormValues } from '@/lib/schemas/onboarding';
import { ALL_CURRENCIES, CurrencyPicker } from '../../../components/CurrencyPicker';
import Feather from '@react-native-vector-icons/feather';
import { useSupabase } from '../../../hooks/useSupabase';
import { useUserStore } from '../../../store/userStore';

export default function OnboardingScreen() {

  const {user}=useUser()
  const setCurrency=useUserStore((s)=>s.setCurrency)
  const setNeedsOnboarding=useUserStore((s)=>s.setNeedsOnboarding)

  const {
    control,
    handleSubmit,
    formState:{errors:formErrors },

  }=useForm<OnboardingFormValues>({
   mode:"onBlur",
defaultValues:{
  startingBalance:""
}
  })

  const [selectedCurrency,setSelectedCurrency]=useState(
    ALL_CURRENCIES.find((c)=>c.code === "INR") ?? ALL_CURRENCIES[0]
  );

  const [pickerOpen,setPickerOpen]=useState(false)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState("")
  const router=useRouter()

  const authSupabase=useSupabase()

  const handleSave=async({startingBalance}:OnboardingFormValues)=>{
    console.log("yha aa gye")
      const parsed=parseFloat(startingBalance.replace(/,/g,""))
      setSaving(true)
// const { data, error } = await authSupabase.rpc("check_auth_role");



      setError("")

      const {error:updateError}=await authSupabase
      .from("users")
      .update({
        currency:selectedCurrency.code
      })
      .eq("clerk_id",user!.id);

      if(updateError){
        setSaving(false)
        setError("Something went wrong.Please try again.")
        return;
      }

      const {data:defaultAccount,error:accountFetchError}=
      await authSupabase
      .from("accounts")
      .select("id,balance")
      .eq("user_id",user!.id)
      .eq("is_default",true)
      .single()

      console.log(defaultAccount,"see default account")

      if(accountFetchError || !defaultAccount){
        console.log(accountFetchError,"see fetch error")
        setSaving(false)
        setError("Something went wrong.Please try again,")
        return;
      }

      const {error:txError}=await authSupabase.from("transactions").
      insert({
        user_id:user!.id,
        account_id:defaultAccount.id,
        type:"INCOME",
        amount:parsed,
        category:"other_income",
        description:"Starting Balance",
        date:new Date().toISOString(),
        input_method:"MANUAL"
      })

      if(txError){
        console.log(txError,"see tx error")
        setSaving(false)
        setError("Something went wrong.Please try again.")
        return;
      }

      const {error:balanceError}=await authSupabase
      .from("accounts")
      .update({balance:defaultAccount.balance + parsed})
      .eq("id",defaultAccount.id)

      console.log(balanceError,"see balance error")


      setSaving(false)

      if(balanceError){
        setError("Something went wrong.Please try again.")
        return;
      }

      setCurrency(selectedCurrency.code)
      setNeedsOnboarding(false)
      router.replace("/(root)/(tabs)")






  }


  return (
  <SafeAreaView className='flex-1 bg-brand-body' edges={["top"]}> 
    <KeyboardAvoidingView
    behavior={Platform.OS === "ios" ? "padding":"height"}
    className='flex-1'
    >
     <View className="flex-1 justify-center px-6 -mt-16">
        <Image
          source={require("../../../assets/images/welth.png")}
          className="w-32 h-14 mb-10"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-[#1A1D26] tracking-tight mb-2 leading-tight">
          Let&apos;s get you set up
        </Text>
        <Text className="text-brand-text-muted text-sm mb-10">
          A couple of quick details to personalize your experience
        </Text>

        <Text className='text-brand-bg text-xs font-medium mb-1.5'>
          Starting Balance
        </Text>

        <View className="flex-row items-center bg-white border border-[#E8E6DF] rounded-xl px-4 mb-1">
          <Text className="text-brand-text-secondary text-sm mr-2">
              {selectedCurrency.symbol}
            </Text>

           <Controller
          control={control}
          name="startingBalance"
          render={({ field: { value, onChange } }) => {
            return (
              <TextInput
                className="flex-1 py-3.5 mb-1.5 text-sm text-brand-bg"
                 placeholder="e.g. 50000"
                  placeholderTextColor="#8A8D96"
                  keyboardType="numeric"
                  returnKeyType="done"
                  value={value}
                  onChangeText={(v)=>{
                    setError("")
                    onChange(v)
                  }}
                
               
              />
            );
          }}
        />

        </View>

       
        {formErrors.startingBalance && (
            <Text className="text-brand-coral text-xs mb-4">
              {formErrors.startingBalance.message}
            </Text>
          )}
          <View className="mb-4" />
     
      
         {/* Currency picker */}
          <Text className="text-brand-bg text-xs font-medium mb-1.5">
            Currency
          </Text>

          <TouchableOpacity
          onPress={()=>setPickerOpen(true)}
          className='flex-row items-center justify-between bg-white
          border border-[#E8E6DF] rounded-xl px-4 py-3.5 mb-6
          '
          >
                <Text className="text-sm text-brand-bg">
              {selectedCurrency.symbol} {selectedCurrency.code} —{" "}
              {selectedCurrency.name}
            </Text>
            <Feather name="chevron-down" size={16} color="#8A8D96" />
          </TouchableOpacity>

            {error ? (
            <Text className="text-brand-coral text-xs mb-4">{error}</Text>
          ) : null}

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

  
      </View> 
    </KeyboardAvoidingView>

    <CurrencyPicker 
     visible={pickerOpen}
     selectedCode={selectedCurrency.code}
     onSelect={(currency)=>{
      setSelectedCurrency(currency)
      setPickerOpen(false)
     }}
     onClose={()=>setPickerOpen(false)}
    
    />
  </SafeAreaView>
  );
}