import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { AvailabilityToggle } from '../components/AvailabilityToggle';
import { api } from '../lib/api';
import { useAuthStore } from '../store/auth.store';

export function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleOnline = async () => {
    setLoading(true);
    try {
      const next = !isOnline;
      await api.put('/merchant/availability', { isOnline: next });
      setIsOnline(next);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <View className="rounded-xl bg-white p-4">
        <Text className="text-lg font-bold text-slate-900">{user?.name ?? 'Merchant User'}</Text>
        <Text className="text-sm text-slate-600">{user?.phone}</Text>

        <Text className="mt-4 text-sm font-medium text-slate-700">Store Status</Text>
        <View className="mt-2 self-start">
          {loading ? <ActivityIndicator /> : <AvailabilityToggle value={isOnline} onToggle={toggleOnline} />}
        </View>
      </View>

      <View className="mt-3">
        <Text onPress={() => logout()} className="text-center font-semibold text-red-600">Logout</Text>
      </View>
    </View>
  );
}
