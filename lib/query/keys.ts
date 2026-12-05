import { TransactionFilter } from "../services/transactions";

// for query key
export const queryKeys={
  accounts:(userId?:string)=>["accounts",userId] as const,
  transactions:(userId?:string,filters:TransactionFilter={})=>
  ["transactions",userId,filters] as const,
  budget:(userId?:string)=>["budget",userId] as const,
}