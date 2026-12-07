
import { useUser } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "../useSupabase";

import { getBudget, upsertBudget } from "@/lib/services/budget";
import { createTransaction, deleteTransaction, NewTransaction, Transaction, TransactionType } from "@/lib/services/transactions";

export function useDeleteTransactionMutation() {
    const supabase=useSupabase()

  const queryClient=useQueryClient()

   return useMutation({
    mutationFn:(
      tx:Pick<Transaction,"id"|"account_id"|"amount"|"type">
    )=>
        deleteTransaction(
          supabase,
          tx.id,
          tx.account_id,
          tx.amount,
          tx.type as TransactionType
        ),
    onSuccess:(result)=>{
       if(result.error) return;
      queryClient.invalidateQueries({
        queryKey:["transactions"]
      })
      queryClient.invalidateQueries({
        queryKey:["accounts"]
      })

    }

   })
  
}


export function useCreateTransactionMutation() {
    const supabase=useSupabase()

  const queryClient=useQueryClient()

   return useMutation({
    mutationFn:(payload:NewTransaction)=>createTransaction(supabase,payload),
    onSuccess:(result)=>{
       if(result.error) return;
      queryClient.invalidateQueries({
        queryKey:["transactions"]
      })
      queryClient.invalidateQueries({
        queryKey:["accounts"]
      })

    }

   })
  
}