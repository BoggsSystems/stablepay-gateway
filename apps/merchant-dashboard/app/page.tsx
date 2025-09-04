import Link from 'next/link';
import { Card } from '@stablepay/ui';

export default function HomePage() {
  return (
    <div className="max-w-md mx-auto">
      <Card className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          StablePay Checkout
        </h1>
        <p className="text-gray-600 mb-6">
          Secure cryptocurrency payment processing
        </p>
        <Link
          href="/pay/demo"
          className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          View Demo Payment
        </Link>
      </Card>
    </div>
  );
}