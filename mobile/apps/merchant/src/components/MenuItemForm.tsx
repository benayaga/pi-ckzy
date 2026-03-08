import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import type { MenuItem } from '../types';

export function MenuItemForm({
  item,
  onSave,
  onCancel
}: {
  item: MenuItem;
  onSave: (payload: { name: string; price: number; description?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(String(item.price));
  const [description, setDescription] = useState(item.description ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setLoading(true);
    setError('');
    try {
      await onSave({ name, price: Number(price), description });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="rounded-xl bg-white p-4">
      <Text className="mb-1 text-sm text-slate-700">Name</Text>
      <TextInput value={name} onChangeText={setName} className="mb-2 rounded-lg border border-slate-300 p-3" />

      <Text className="mb-1 text-sm text-slate-700">Price</Text>
      <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" className="mb-2 rounded-lg border border-slate-300 p-3" />

      <Text className="mb-1 text-sm text-slate-700">Description</Text>
      <TextInput value={description} onChangeText={setDescription} className="rounded-lg border border-slate-300 p-3" multiline />

      {!!error && <Text className="mt-2 text-red-600">{error}</Text>}

      <View className="mt-3 flex-row gap-2">
        <Pressable onPress={onCancel} className="flex-1 rounded-lg bg-slate-200 p-3"><Text className="text-center font-semibold">Cancel</Text></Pressable>
        <Pressable onPress={save} className="flex-1 rounded-lg bg-slate-900 p-3">
          {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-center font-semibold text-white">Save</Text>}
        </Pressable>
      </View>
    </View>
  );
}
