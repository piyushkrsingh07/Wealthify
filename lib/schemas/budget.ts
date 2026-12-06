import {z} from "zod"

export const monthlyBudgetSchema=z.object({
    monthlyBalance:z
    .string()
    .min(1,"Please enter a monthly budget")
    .refine((v)=>{
      const parsed=parseFloat(v.replace(/,/g,""));
      return !Number.isNaN(parsed) && parsed>0
    },"Please enter a valid starting balance.")
})

export type MonthlyBudgetFormValues=z.infer<typeof monthlyBudgetSchema>