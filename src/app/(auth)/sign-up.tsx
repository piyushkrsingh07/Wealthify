import { View, Text, KeyboardAvoidingView, Platform, Image, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native'
import React, { useState } from 'react'
import { useSignUp,useAuth } from '@clerk/expo'
import { Link, useRouter } from 'expo-router'
import {Controller, useForm} from "react-hook-form"
import { SignUpFormValues, signUpSchema } from '../../../lib/schemas/auth'
import {zodResolver} from "@hookform/resolvers/zod"

export default function SignUpScreen() {

    const {signUp,errors,fetchStatus}=useSignUp()

    const {isSignedIn}=useAuth()

    const router=useRouter()

    const isLoading=fetchStatus === "fetching"
    const [email, setEmail] = useState("");

    const {
        control,
        handleSubmit,
        formState:{errors:formErrors},

    }=useForm<SignUpFormValues>({
      resolver:zodResolver(signUpSchema),
      mode:"onBlur",
      defaultValues:{
        firstName:"",
        lastName:"",
        email:"",
        password:""
      }
    })

    const {
        control:codeControl,
        handleSubmit:handleCodeSubmit,
        formState:{errors:codeErrors}
    }=useForm<{code:string}>({
          mode:"onBlur",
      defaultValues:{
        code:""
      }
    })

    const onSignUpPress=async(values:SignUpFormValues)=>{
      setEmail(values.email)

      const {error}= await signUp.password({
        emailAddress:values.email,
        password:values.password,
        firstName:values.firstName,
        lastName:values.lastName
      })
 if (error) {
      console.error(JSON.stringify(error, null, 2));
      return;
    }

    if(!error) await signUp.verifications.sendEmailCode()

    }

    const onVerifyPress=async({code}:{code:string})=>{
      await signUp.verifications.verifyEmailCode({code})

          if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    } else {
      console.error("Sign-up attempt not complete:", signUp);
    }
    }

     if (signUp.status === "complete" || isSignedIn) {
    return null;
  }

          if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
         <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-brand-body"
      >
         <View className="flex-1 justify-center px-6 -mt-8">
          <Image
            source={require("../../../assets/images/welth.png")}
            className="w-32 h-14 mb-6"
            resizeMode="contain"
          />
          <Text className="text-3xl font-bold text-[#1A1D26] tracking-tight mb-1.5 leading-tight">
            Verify your account
          </Text>
          <Text className="text-brand-text-muted text-[15px] mb-7">
            We sent a code to {email}
          </Text>

            <Controller
            control={codeControl}
            name="code"
            render={({field:{value,onChange}})=>{
               return (
                <TextInput
                 className='w-full border border-[#E5E2DA] bg-white rounded-xl px-4 py-3.5 mb-3 text-[15px] text-[#1A1D26]'
                 placeholder='Enter Verification Code'
                 placeholderTextColor="#8A8D96"
                 onChangeText={onChange}
                 value={value}
          
                
                />
               )
            }}
          
          />
          {codeErrors.code && (
            <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
              {codeErrors.code.message}
            </Text>
          )}

              {errors.fields.code && (
            <Text className="text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium">
              {errors.fields.code.message}
            </Text>
          )}

          <TouchableOpacity
   disabled={isLoading}
   onPress={() => handleCodeSubmit(onVerifyPress)()}
    className="w-full bg-brand-blue py-4 rounded-xl items-center justify-center mt-2 mb-5"
   >
      {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base tracking-wide">Verify</Text>
          )}
   </TouchableOpacity>

       <TouchableOpacity
            onPress={() => signUp.verifications.sendEmailCode()}
            className="items-center py-2.5"
          >
            <Text className="text-brand-blue text-sm font-medium">I need a new code</Text>
          </TouchableOpacity>
    
              <TouchableOpacity onPress={() => signUp.reset()} className="items-center py-2">
            <Text className="text-brand-text-muted text-sm font-medium">Start over</Text>
          </TouchableOpacity>



          </View>







      </KeyboardAvoidingView>
    )
  


    }
  return (
   <KeyboardAvoidingView
     behavior={Platform.OS === "ios"?"padding":"height"}
     className='flex-1 bg-brand-body'
   >
    <View className='flex-1 justify-center px-6 -mt-8'>
        <Image
         source={require("../../../assets/images/welth.png")}
         className='w-32 h-14 mb-6'
         resizeMode='contain'
        />
        <Text className='text-3xl font-bold text-[#1A1D26] tracking-tight mb-1.5 leading-tight'>
           Create account
        </Text>
         <Text className="text-brand-text-muted text-[15px] mb-7">
          Track your money, powered by AI
        </Text>
   
         <View className='flex-row gap-3 mb-3'>
          <Controller
            control={control}
            name="firstName"
            render={({field:{value,onChange}})=>{
               return (
                <TextInput
                 className='flex-1 border border-[#E5E2DA] bg-white rounded-xl px-4 py-3.5 text-[15px] text-[#1A1D26]'
                 placeholder='First  name'
                 placeholderTextColor="#8A8D96"
                 onChangeText={onChange}
                 value={value}
                 autoCapitalize='words'
                
                />
               )
            }}
          
          />

           <Controller
            control={control}
            name="lastName"
            render={({field:{value,onChange}})=>{
               return (
                <TextInput
                 className='flex-1 border border-[#E5E2DA] bg-white rounded-xl px-4 py-3.5 text-[15px] text-[#1A1D26]'
                 placeholder='Last name'
                 placeholderTextColor="#8A8D96"
                 onChangeText={onChange}
                 value={value}
                 autoCapitalize='words'
                
                />
               )
            }}
          
          />
         </View>
       {(formErrors.firstName || formErrors.lastName) && (
        <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
            {formErrors?.firstName?.message || formErrors.lastName?.message}

        </Text>
       )}

        <Controller
            control={control}
            name="email"
            render={({field:{value,onChange}})=>{
               return (
                <TextInput
                 className='w-full border border-[#E5E2DA] bg-white rounded-xl px-4 py-3.5 mb-3 text-[15px] text-[#1A1D26]'
                 placeholder='Email Address'
                 placeholderTextColor="#8A8D96"
                 onChangeText={onChange}
                 value={value}
                 autoCapitalize='none'
                
                />
               )
            }}
          
          />

            {formErrors.email && (
        <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
            {formErrors?.email?.message || formErrors.lastName?.message}

        </Text>
       )}

       {errors.fields.emailAddress && (
        <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
            {errors.fields.emailAddress.message || formErrors.lastName?.message}

        </Text>
       )}

        <Controller
            control={control}
            name="password"
            render={({field:{value,onChange}})=>{
               return (
                <TextInput
                 className='w-full border border-[#E5E2DA] bg-white rounded-xl px-4 py-3.5 mb-3 text-[15px] text-[#1A1D26]'
                 placeholder='Password'
                 placeholderTextColor="#8A8D96"
                 onChangeText={onChange}
                 value={value}
                 
                secureTextEntry
                />
               )
            }}
          
          />

            {formErrors.password && (
        <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
            {formErrors?.password?.message || formErrors.lastName?.message}

        </Text>
       )}

       {errors.fields.password && (
        <Text className='text-brand-coral -mt-1.5 mb-3 ml-1 text-xs font-medium'>
            {errors.fields.password.message || formErrors.lastName?.message}

        </Text>
       )}

   <TouchableOpacity
   disabled={isLoading}
   onPress={() => handleSubmit(onSignUpPress)()}
    className="w-full bg-brand-blue py-4 rounded-xl items-center justify-center mt-2 mb-5"
   >
      {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base tracking-wide">Sign Up</Text>
          )}
   </TouchableOpacity>
       
        <View className="flex-row justify-center items-center mt-1">
          <Text className="text-brand-text-muted text-sm">
            Already have an account?{" "}
          </Text>
          <Link href="/sign-in">
            <Text className="text-brand-blue font-semibold text-sm">Sign In</Text>
          </Link>
        </View>


 {/* Required by Clerk for bot protection */}
        <View nativeID="clerk-captcha" />

       
        
    </View>
     
   </KeyboardAvoidingView>
  )
}