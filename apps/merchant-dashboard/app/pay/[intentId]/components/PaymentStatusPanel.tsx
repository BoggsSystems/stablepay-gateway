'use client';

import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Card, Button, Badge } from '@stablepay/ui';
import { useClipboard, usePolling } from '@stablepay/hooks';
import { createApiClient, PaymentIntentDetails } from '@stablepay/api-client';

interface PaymentStatusPanelProps {
  intentId: string;
  initialIntent: PaymentIntentDetails;
}

const apiClient = createApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'
});

export function PaymentStatusPanel({ intentId, initialIntent }: PaymentStatusPanelProps) {
  const [intent, setIntent] = useState<PaymentIntentDetails>(initialIntent);
  const { copy, copied } = useClipboard();

  const fetchIntent = async () => {
    try {
      const updated = await apiClient.getPaymentIntent(intentId);
      setIntent(updated);
      
      if (updated.status === 'succeeded') {
        window.location.href = '/success';
      }
    } catch (error) {
      console.error('Failed to fetch intent:', error);
    }
  };

  usePolling(5000, fetchIntent, {
    enabled: intent.status === 'pending'
  });

  const getStatusBadge = () => {
    switch (intent.status) {
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'succeeded':
        return <Badge variant="success">Confirmed</Badge>;
      case 'settled':
        return <Badge variant="success">Settled</Badge>;
      case 'refunded':
        return <Badge variant="error">Refunded</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const timeRemaining = new Date(intent.expiresAt).getTime() - Date.now();
  const minutes = Math.max(0, Math.floor(timeRemaining / (1000 * 60)));
  const seconds = Math.max(0, Math.floor((timeRemaining % (1000 * 60)) / 1000));

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Payment Required</h1>
          <div className="flex items-center justify-center gap-2 mb-4">
            {getStatusBadge()}
          </div>
          
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {intent.amount} {intent.currency}
          </div>
          <div className="text-sm text-gray-600 mb-6">
            on {intent.chain}
          </div>

          {intent.status === 'pending' && (
            <div className="text-sm text-gray-600 mb-6">
              Expires in {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
          )}
        </div>
      </Card>

      {intent.status === 'pending' && (
        <Card>
          <div className="text-center">
            <div className="mb-4">
              <QRCodeSVG
                value={intent.address}
                size={200}
                className="mx-auto border-2 border-gray-200 rounded"
              />
            </div>
            
            <div className="text-sm text-gray-600 mb-2">Send to address:</div>
            <div className="bg-gray-100 p-3 rounded text-sm font-mono break-all mb-4">
              {intent.address}
            </div>
            
            <Button
              onClick={() => copy(intent.address)}
              variant="outline"
              className="w-full"
            >
              {copied ? 'Copied!' : 'Copy Address'}
            </Button>
          </div>
        </Card>
      )}

      {intent.status !== 'pending' && (
        <Card>
          <div className="text-center space-y-2">
            {intent.txHash && (
              <div>
                <div className="text-sm text-gray-600">Transaction Hash:</div>
                <div className="font-mono text-xs break-all bg-gray-100 p-2 rounded">
                  {intent.txHash}
                </div>
              </div>
            )}
            
            <div>
              <div className="text-sm text-gray-600">Confirmations:</div>
              <div className="font-semibold">
                {intent.confirmations}/{intent.requiredConfirmations}
              </div>
            </div>
          </div>
        </Card>
      )}

      {intent.status === 'pending' && (
        <Card variant="outline">
          <div className="text-center text-sm text-gray-600">
            <div className="animate-pulse mb-2">⏳</div>
            <div>Waiting for payment confirmation...</div>
            <div className="text-xs mt-1">
              This page will update automatically
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}