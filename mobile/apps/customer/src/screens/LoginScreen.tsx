import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { api } from '../lib/api';
import { registerForPushToken } from '../lib/push';
import { useAuthStore } from '../store/auth.store';

const LoginSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/),
  otp: z.string().length(6).optional()
});

type LoginFormValues = z.infer<typeof LoginSchema>;

export function LoginScreen() {
  const navigation = useNavigation();
  const login = useAuthStore((state) => state.login);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { control, handleSubmit, getValues } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { phone: '+91', otp: '' }
  });

  const sendOtp = async () => {
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/send-otp', { phone: getValues('phone') });
      setStep('otp');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = handleSubmit(async (values) => {
    setLoading(true);
    setError('');
    try {
      const result = await api.post<{ accessToken: string; refreshToken: string; user: { id: string; phone: string } }>(
        '/auth/verify-otp',
        { phone: values.phone, otp: values.otp }
      );
      await login(result);
      await registerForPushToken();
      navigation.navigate('Tabs' as never);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  });

  return (
    <View className="flex-1 items-center justify-center bg-slate-100 p-6">
      <View className="w-full rounded-2xl bg-white p-5 shadow-sm">
        <Text className="text-2xl font-bold text-slate-900">Welcome to Pickzy</Text>
        <Text className="mt-1 text-sm text-slate-600">Skip the wait, skip the fee.</Text>

        <Text className="mt-4 text-sm text-slate-700">Phone</Text>
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, value } }) => (
            <TextInput className="mt-1 rounded-lg border border-slate-300 p-3" value={value} onChangeText={onChange} keyboardType="phone-pad" />
          )}
        />

        {step === 'otp' && (
          <>
            <Text className="mt-4 text-sm text-slate-700">OTP</Text>
            <Controller
              control={control}
              name="otp"
              render={({ field: { onChange, value } }) => (
                <TextInput className="mt-1 rounded-lg border border-slate-300 p-3" value={value} onChangeText={onChange} keyboardType="number-pad" />
              )}
            />
          </>
        )}

        {!!error && <Text className="mt-3 text-sm text-red-600">{error}</Text>}

        <Pressable
          disabled={loading}
          onPress={step === 'phone' ? sendOtp : verifyOtp}
          className="mt-5 items-center rounded-lg bg-slate-900 p-3"
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text className="font-semibold text-white">{step === 'phone' ? 'Send OTP' : 'Verify OTP'}</Text>}
        </Pressable>
      </View>
    </View>
  );
}
