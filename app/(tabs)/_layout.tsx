import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { colors, font } from '@/theme'

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border, height: 85, paddingBottom: 28, paddingTop: 8 },
      tabBarActiveTintColor: colors.blue,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: { fontSize: font.xs, fontWeight: '600' },
      headerStyle: { backgroundColor: colors.bg },
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: '700' },
    }}>
      <Tabs.Screen name="index" options={{
        title: 'Pipeline',
        tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="intel" options={{
        title: 'Intel',
        tabBarIcon: ({ color, size }) => <Ionicons name="bulb-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="record" options={{
        title: 'Record',
        tabBarIcon: ({ color, size }) => <Ionicons name="mic-outline" size={22} color={color} />,
      }} />
      <Tabs.Screen name="expenses" options={{
        title: 'Expenses',
        tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="mentor" options={{
        title: 'Mentor',
        tabBarIcon: ({ color, size }) => <Ionicons name="school-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="money" options={{
        title: 'Earnings',
        tabBarIcon: ({ color, size }) => <Ionicons name="cash-outline" size={size} color={color} />,
      }} />
    </Tabs>
  )
}
