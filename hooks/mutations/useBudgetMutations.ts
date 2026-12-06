import { queryKeys } from "@/lib/query/keys";
import { useUser } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "../useSupabase";

import { getBudget, upsertBudget } from "@/lib/services/budget";

export function useUpsertBudgetMutation() {
    const supabase=useSupabase()
  const { user } = useUser();
  const queryClient=useQueryClient()

   return useMutation({
    mutationFn:(amount:number)=>upsertBudget(supabase,user!.id,amount),
    onSuccess:()=>{
      queryClient.invalidateQueries({
        queryKey:["budget"]
      })
    }

   })
  
}
