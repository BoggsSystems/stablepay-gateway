import { notFound } from 'next/navigation';
import { createApiClient } from '@stablepay/api-client';
import { PaymentStatusPanel } from './components/PaymentStatusPanel';

interface PayPageProps {
  params: {
    intentId: string;
  };
}

const apiClient = createApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'
});

async function getPaymentIntent(id: string) {
  try {
    if (id === 'demo') {
      return {
        id: 'demo-intent-123',
        address: '0x742d35Cc6A4B5E65E54a5B4A5E65E54a5B4A5E65E54a',
        amount: '100.00',
        currency: 'USDC' as const,
        chain: 'polygon' as const,
        status: 'pending' as const,
        txHash: null,
        settlementStatus: 'none' as const,
        confirmations: 0,
        requiredConfirmations: 12,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString()
      };
    }
    
    return await apiClient.getPaymentIntent(id);
  } catch (error) {
    return null;
  }
}

export default async function PayPage({ params }: PayPageProps) {
  const intent = await getPaymentIntent(params.intentId);
  
  if (!intent) {
    notFound();
  }

  return (
    <PaymentStatusPanel 
      intentId={params.intentId}
      initialIntent={intent}
    />
  );
}