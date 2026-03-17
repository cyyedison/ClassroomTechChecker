import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import { Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useApp();
  const C = Colors[colorScheme];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12, gap: 6 }}>
      <MaterialIcons
        name={colorScheme === 'dark' ? 'nights-stay' : 'wb-sunny'}
        size={18}
        color={C.icon}
      />
      <Switch
        value={colorScheme === 'dark'}
        onValueChange={toggleColorScheme}
        trackColor={{ false: '#ccc', true: '#29a8d0' }}
        thumbColor="#fff"
      />
    </View>
  );
}

export default function TabLayout() {
  const { colorScheme } = useApp();
  const C = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.tint,
        tabBarInactiveTintColor: C.tabIconDefault,
        tabBarStyle: { height: 65 + insets.bottom, paddingBottom: insets.bottom + 10, paddingTop: 8, backgroundColor: C.card, borderTopColor: C.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerShown: true,
        headerStyle: { backgroundColor: C.card },
        headerTintColor: C.text,
        tabBarButton: HapticTab,
        headerRight: () => <ThemeToggle />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Rooms',
          tabBarIcon: ({ color }) => <MaterialIcons name="home" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Issues',
          tabBarIcon: ({ color }) => <MaterialIcons name="warning" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color }) => <MaterialIcons name="bar-chart" size={28} color={color} />,
        }}
      />
    </Tabs>
  );
}
