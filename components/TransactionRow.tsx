import { Transaction } from '@/lib/services/transactions'
import React from 'react'
import { Text, View } from 'react-native';

const TransactionRow = ({
    tx,
    onDelete
}:{
    tx:Transaction;
    onDelete?:()=>void
}) => {
  return (
    <View>
        <Text>Transaction Row</Text>

    </View>
  )
}

export default TransactionRow