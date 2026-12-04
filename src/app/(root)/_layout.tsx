import { View, Text, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Redirect, Slot, usePathname } from 'expo-router'
import { useAuth } from '@clerk/expo';
import { useUserStore } from '../../../store/userStore';
import { useUserSync } from '../../../hooks/useUserSync';

export default function RootGroupLayout() {

      const {isSignedIn,isLoaded}=useAuth()

      const needsOnboarding=useUserStore((state)=>state.needsOnboarding)
      const pathname=usePathname()

      const [minLoadOne,setMinLoadOne]=useState(false)

      useUserSync()

      useEffect(()=>{
        const t=setTimeout(()=>setMinLoadOne(true),1500)
        return ()=>clearTimeout(t)
      },[])
    
      if(!isLoaded){
        return null;
      }
    
      if(!isSignedIn){
       return   <Redirect href="/sign-in"/>
      }

      if(!minLoadOne || needsOnboarding === null){
        return (
          <View className='flex-1 bg-brand-body items-center justify-center'>
            <ActivityIndicator size="large" color="#1A1D26"/>
          </View>
        )
      }

      if(needsOnboarding && pathname !== "/onboarding"){
        return <Redirect href="/onboarding" />
      }


  return (
  <Slot/>
  )
}