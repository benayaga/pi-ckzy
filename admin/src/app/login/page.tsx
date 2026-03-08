'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { apiPost } from '../../lib/api';
import { getCurrentUser, saveAccessToken } from '../../lib/auth';

const LoginSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/),
  otp: z.string().length(6).optional()
});

type LoginValues = z.infer<typeof LoginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, getValues } = useForm<LoginValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { phone: '+91', otp: '' }
  });

  const sendOtp = async () => {
    setLoading(true);
    setError('');
    try {
      await apiPost('/auth/send-otp', { phone: getValues('phone') });
      setStep('otp');
    } catch (err) {
      setError((err as Error).message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = handleSubmit(async (values) => {
    setLoading(true);
    setError('');
    try {
      const data = await apiPost<{ accessToken: string }>('/auth/verify-otp', {
        phone: values.phone,
        otp: values.otp
      });
      saveAccessToken(data.accessToken);
      const user = getCurrentUser();
      if (!user || user.role !== 'ADMIN') {
        setError('Only admin users can log in to this panel.');
        return;
      }
      router.replace('/dashboard');
    } catch (err) {
      setError((err as Error).message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="mx-auto mt-24 w-full max-w-md rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Pickzy Admin Login</h1>
      <p className="mt-1 text-sm text-slate-600">Sign in with OTP.</p>

      <label className="mt-4 block text-sm font-medium">Phone</label>
      <Controller
        control={control}
        name="phone"
        render={({ field }) => <input {...field} className="mt-1 w-full rounded-lg border border-slate-300 p-2" placeholder="+919876543210" />}
      />

      {step === 'otp' && (
        <>
          <label className="mt-4 block text-sm font-medium">OTP</label>
          <Controller
            control={control}
            name="otp"
            render={({ field }) => <input {...field} className="mt-1 w-full rounded-lg border border-slate-300 p-2" placeholder="123456" />}
          />
        </>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        disabled={loading}
        onClick={step === 'phone' ? sendOtp : verifyOtp}
        className="mt-5 w-full rounded-lg bg-slate-900 p-2 font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Please wait...' : step === 'phone' ? 'Send OTP' : 'Verify OTP'}
      </button>
    </div>
  );
}
