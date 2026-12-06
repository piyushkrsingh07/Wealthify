import { queryKeys } from "@/lib/query/keys";
import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "../useSupabase";

import {
    getTransactions,
    TransactionFilter,
} from "@/lib/services/transactions";

export function useTransactionsQuery(filters: TransactionFilter = {}) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.transactions(user?.id, filters),
    queryFn: () => getTransactions(supabase, user!.id, filters), // tells user exist no runtime checks
    enabled: !!user,
  });
}
