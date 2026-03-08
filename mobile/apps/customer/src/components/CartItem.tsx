import { Pressable, Text, View } from 'react-native';

export function CartItem({
  name,
  quantity,
  price,
  onIncrease,
  onDecrease
}: {
  name: string;
  quantity: number;
  price: number;
  onIncrease: () => void;
  onDecrease: () => void;
}) {
  return (
    <View className="mb-3 rounded-xl bg-white p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="font-medium text-slate-900">{name}</Text>
        <Text className="font-semibold text-slate-900">₹{price * quantity}</Text>
      </View>
      <View className="mt-3 flex-row items-center gap-3">
        <Pressable className="rounded-md bg-slate-200 px-3 py-1" onPress={onDecrease}>
          <Text className="font-semibold text-slate-900">-</Text>
        </Pressable>
        <Text className="text-slate-700">{quantity}</Text>
        <Pressable className="rounded-md bg-slate-200 px-3 py-1" onPress={onIncrease}>
          <Text className="font-semibold text-slate-900">+</Text>
        </Pressable>
      </View>
    </View>
  );
}
