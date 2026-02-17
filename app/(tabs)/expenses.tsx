import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import KPI from '@/components/KPI'
import Badge from '@/components/Badge'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import type { ExpenseCategory } from '@/types'

const IRS_RATE = 0.67
const CATS: { key: ExpenseCategory; label: string; icon: string }[] = [
  { key: 'mileage', label: 'Mileage', icon: 'car-outline' },
  { key: 'meals', label: 'Meals', icon: 'restaurant-outline' },
  { key: 'lodging', label: 'Lodging', icon: 'bed-outline' },
  { key: 'supplies', label: 'Supplies', icon: 'cube-outline' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
]

const fmtd = (n: number) => '$' + n.toFixed(2)

export default function ExpensesScreen() {
  const { expenses, totalExpenses, totalMiles, projects, addExpense, submitExpenses } = useApp()
  const [category, setCategory] = useState<ExpenseCategory>('mileage')
  const [amount, setAmount] = useState('')
  const [miles, setMiles] = useState('')
  const [desc, setDesc] = useState('')
  const [receiptUri, setReceiptUri] = useState<string | null>(null)

  const unsubmitted = expenses.filter(e => !e.submitted)

  const handleAdd = () => {
    if (!desc.trim()) { Alert.alert('Required', 'Please add a description'); return }
    const amt = category === 'mileage' ? (parseInt(miles) || 0) * IRS_RATE : parseFloat(amount) || 0
    addExpense({
      id: 'e-' + Date.now(), date: new Date().toISOString().slice(0, 10),
      category, amount: amt, description: desc, miles: parseInt(miles) || undefined,
      receiptUri: receiptUri || undefined, submitted: false,
    })
    setAmount(''); setMiles(''); setDesc(''); setReceiptUri(null)
  }

  const pickReceipt = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 })
    if (!result.canceled && result.assets[0]) setReceiptUri(result.assets[0].uri)
  }

  const handleSendoff = () => {
    Alert.alert('Monthly Send-off', 'Send ' + unsubmitted.length + ' expenses (' + fmtd(totalExpenses) + ') to CFO/Accounting?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send', onPress: submitExpenses },
    ])
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.kpiRow}>
        <KPI label="Unreported" value={fmtd(totalExpenses)} color={colors.amber} />
        <KPI label="Miles" value={totalMiles.toString()} color={colors.blue} />
      </View>

      {/* Add form */}
      <Card>
        <SectionLabel>Add Expense</SectionLabel>
        {/* Category picker */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <View style={styles.chipRow}>
            {CATS.map(c => (
              <TouchableOpacity key={c.key} onPress={() => setCategory(c.key)}
                style={[styles.chip, category === c.key && styles.chipActive]}>
                <Ionicons name={c.icon as any} size={14} color={category === c.key ? '#fff' : colors.textMuted} />
                <Text style={[styles.chipText, category === c.key && { color: '#fff' }]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {category === 'mileage' ? (
          <View style={styles.inputRow}>
            <TextInput value={miles} onChangeText={setMiles} keyboardType="numeric" placeholder="Miles driven"
              placeholderTextColor={colors.textTiny} style={[styles.input, { flex: 1 }]} />
            <Text style={styles.rateNote}>{fmtd(IRS_RATE)}/mi</Text>
          </View>
        ) : (
          <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount ($)"
            placeholderTextColor={colors.textTiny} style={styles.input} />
        )}

        <TextInput value={desc} onChangeText={setDesc} placeholder="Description" placeholderTextColor={colors.textTiny} style={[styles.input, { marginTop: 8 }]} />

        <View style={styles.bottomRow}>
          <TouchableOpacity onPress={pickReceipt} style={styles.receiptBtn}>
            <Ionicons name="camera-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.receiptText}>{receiptUri ? 'Receipt captured' : 'Snap Receipt'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleAdd} style={styles.addBtn}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Send-off */}
      {unsubmitted.length > 0 && (
        <TouchableOpacity onPress={handleSendoff} style={styles.sendoffBtn}>
          <Ionicons name="send-outline" size={16} color="#fff" />
          <Text style={styles.sendoffText}>Monthly Send-off ({unsubmitted.length} items · {fmtd(totalExpenses)})</Text>
        </TouchableOpacity>
      )}

      {/* Expense list */}
      <Card>
        <SectionLabel>Recent Expenses</SectionLabel>
        {expenses.slice().reverse().slice(0, 15).map(e => (
          <View key={e.id} style={styles.expRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.expDesc}>{e.description}</Text>
              <Text style={styles.expMeta}>{e.date} · {e.category}{e.miles ? ' · ' + e.miles + ' mi' : ''}</Text>
            </View>
            <Text style={styles.expAmount}>{fmtd(e.amount)}</Text>
            <Badge label={e.submitted ? 'Sent' : 'Pending'}
              color={e.submitted ? colors.emerald : colors.amber}
              bg={e.submitted ? colors.emeraldDim : colors.amberDim} />
          </View>
        ))}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  kpiRow: { flexDirection: 'row', gap: spacing.sm },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: font.sm },
  rateNote: { fontSize: font.xs, color: colors.textMuted },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  receiptBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', borderRadius: radius.sm },
  receiptText: { fontSize: font.sm, color: colors.textSecondary },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blue, paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.sm },
  addBtnText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  sendoffBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.emerald, paddingVertical: 14, borderRadius: radius.md },
  sendoffText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  expRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  expDesc: { fontSize: font.sm, color: colors.textSecondary },
  expMeta: { fontSize: font.xs, color: colors.textTiny, marginTop: 2 },
  expAmount: { fontSize: font.sm, fontWeight: '700', fontFamily: 'monospace', color: colors.text, marginRight: 8 },
})
