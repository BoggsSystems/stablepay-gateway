import { Card, Badge } from '@stablepay/ui';

export default function SuccessPage() {
  return (
    <div className="max-w-md mx-auto">
      <Card className="text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Successful!
        </h1>
        <Badge variant="success" className="mb-4">
          Confirmed
        </Badge>
        <p className="text-gray-600 mb-6">
          Your payment has been confirmed on the blockchain. 
          You should receive a confirmation email shortly.
        </p>
        <div className="text-sm text-gray-500">
          You can safely close this window.
        </div>
      </Card>
    </div>
  );
}