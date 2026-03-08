import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, Text, View } from 'react-native';
import { AvailabilityToggle } from '../components/AvailabilityToggle';
import { MenuItemForm } from '../components/MenuItemForm';
import { api } from '../lib/api';
import type { MenuItem } from '../types';

export function MenuManagementScreen() {
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const query = useQuery({
    queryKey: ['merchant-menu'],
    queryFn: () => api.get<MenuItem[]>('/merchant/menu')
  });

  const toggleAvailability = async (item: MenuItem) => {
    await api.patch(`/merchant/menu/items/${item.id}/availability`, { isAvailable: !item.isAvailable });
    await query.refetch();
  };

  const saveItem = async (payload: { name: string; price: number; description?: string }) => {
    if (!editingItem) return;
    await api.put(`/merchant/menu/items/${editingItem.id}`, payload);
    setEditingItem(null);
    await query.refetch();
  };

  if (query.isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (query.error) return <View className="flex-1 items-center justify-center"><Text className="text-red-600">{(query.error as Error).message}</Text></View>;

  return (
    <View className="flex-1 bg-slate-100 p-4">
      <FlatList
        data={query.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => setEditingItem(item)} className="mb-3 rounded-xl bg-white p-4 shadow-sm">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-semibold text-slate-900">{item.name}</Text>
                <Text className="text-sm text-slate-600">₹{item.price}</Text>
              </View>
              <AvailabilityToggle
                value={item.isAvailable}
                onToggle={() => toggleAvailability(item)}
                trueLabel="Available"
                falseLabel="Unavailable"
              />
            </View>
          </Pressable>
        )}
      />

      <Modal visible={!!editingItem} animationType="slide" onRequestClose={() => setEditingItem(null)}>
        <View className="flex-1 justify-center bg-slate-100 p-4">
          {editingItem && <MenuItemForm item={editingItem} onSave={saveItem} onCancel={() => setEditingItem(null)} />}
        </View>
      </Modal>
    </View>
  );
}
