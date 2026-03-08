import { Pressable, Text, View } from 'react-native';

export function MenuItem({
  item,
  onAdd
}: {
  item: { id: string; name: string; price: number; isVeg: boolean; isAvailable: boolean; description?: string };
  onAdd: () => void;
}) {
  return (
    <View className="mb-3 rounded-xl bg-white p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-semibold text-slate-900">{item.name}</Text>
        <Text className={`text-xs font-medium ${item.isVeg ? 'text-green-700' : 'text-red-700'}`}>
          {item.isVeg ? 'Veg' : 'Non-veg'}
        </Text>
      </View>
      {!!item.description && <Text className="mt-1 text-sm text-slate-500">{item.description}</Text>}
      <View className="mt-2 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-slate-900">₹{item.price}</Text>
        <Pressable
          className={`rounded-lg px-3 py-2 ${item.isAvailable ? 'bg-slate-900' : 'bg-slate-300'}`}
          disabled={!item.isAvailable}
          onPress={onAdd}
        >
          <Text className="text-xs font-medium text-white">Add to Cart</Text>
        </Pressable>
      </View>
    </View>
  );
}
