import { Card, Badge, Button } from '@stablepay/ui';
import Link from 'next/link';

export default function FailedPage() {
  return (
    <div className="max-w-md mx-auto">
      <Card className="text-center">
        <div className="text-6xl mb-4">❌</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Failed
        </h1>
        <Badge variant="error" className="mb-4">
          Failed
        </Badge>
        <p className="text-gray-600 mb-6">
          Your payment could not be processed. This may be due to 
          insufficient funds, network issues, or an expired payment window.
        </p>
        <div className="space-y-3">
          <Button asChild className="w-full">
            <Link href="/">
              Try Again
            </Link>
          </Button>
          <div className="text-sm text-gray-500">
            If you continue to experience issues, please contact support.
          </div>
        </div>
      </Card>
    </div>
  );
}