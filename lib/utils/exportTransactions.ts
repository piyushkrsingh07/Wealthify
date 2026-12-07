import { format } from "date-fns";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Transaction } from "../services/transactions";

const EXPORT_WINDOW_DAYS=30;

function toCsvCell(value:string|number|null){
    if(value === null) return "";
    const str=String(value)

    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}
function buildCsv(transactions:Transaction[]){
    const header=[
           "Date",
    "Type",
    "Category",
    "Description",
    "Amount",
    "Input Method", 
    ]

    const rows=transactions.map((tx)=>[
        format(new Date(tx.date),"yyyy-MM-dd"),
        tx.type,
        tx.category,
        tx.description ?? "",
        tx.amount,
        tx.input_method
    ])

 return [header, ...rows]
    .map((row) => row.map(toCsvCell).join(","))
    .join("\n");
}

export async function exportTransactionToCsv(transactions:Transaction[]){
   const cutoff=new Date()
cutoff.setDate(cutoff.getDate()-EXPORT_WINDOW_DAYS) // This calculates the date 30 days before the current date.

console.log(cutoff.toString(), "see cutoff");

// filter transaction more than cutoff date

const recentTransactions = transactions.filter(
  (tx) => new Date(tx.date) >= cutoff
);

const csv=buildCsv(recentTransactions)

console.log(csv,"see csv")


  const fileName = `transactions-${format(new Date(), "yyyy-MM-dd")}.csv`;
  const file = new File(new Directory(Paths.cache), fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(csv);

    if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "text/csv",
      dialogTitle: "Export transactions",
      UTI: "public.comma-separated-values-text",
    });
  }

  return { count: recentTransactions.length, uri: file.uri };



}