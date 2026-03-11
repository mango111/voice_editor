'use client';
import { useState } from 'react';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';

interface Props {
  onSuccess: () => void;
}

export default function PaymentModal({ onSuccess }: Props) {
  const [loading, setLoading] = useState(false);

  const createOrder = async () => {
    const res = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('supabase.auth.token')}`
      },
      body: JSON.stringify({ amount: 9.99, credits: 100 })
    });
    const data = await res.json();
    return data.id;
  };

  const onApprove = async () => {
    setLoading(true);
    // 轮询检查余额更新
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const res = await fetch('/api/user/credits');
      const data = await res.json();
      if (data.updated) {
        onSuccess();
        return;
      }
    }
    setLoading(false);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">充值积分</h2>
      <div className="mb-6">
        <div className="text-lg">100 积分</div>
        <div className="text-3xl font-bold text-blue-600">$9.99</div>
      </div>
      
      {loading ? (
        <div className="text-center py-4">处理中...</div>
      ) : (
        <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID! }}>
          <PayPalButtons
            createOrder={createOrder}
            onApprove={onApprove}
          />
        </PayPalScriptProvider>
      )}
    </div>
  );
}
