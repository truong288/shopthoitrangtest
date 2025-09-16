import React, { useState } from 'react';
import {
  useStripe,
  useElements,
  PaymentElement,
  Elements
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { CreditCard, Lock } from 'lucide-react';
import { toast } from 'sonner';

// Stripe public key - Thay thế bằng public key thực tế
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

interface StripePaymentFormProps {
  clientSecret: string;
  amount: number;
  onSuccess: (paymentIntentId: string) => void;
  onError: (error: string) => void;
  loading?: boolean;
}

function PaymentForm({ clientSecret, amount, onSuccess, onError, loading }: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/lich-su-don-hang`,
        },
        redirect: 'if_required',
      });

      if (error) {
        console.error('Payment failed:', error);
        onError(error.message || 'Thanh toán thất bại');
      } else if (paymentIntent) {
        console.log('Payment succeeded:', paymentIntent);
        onSuccess(paymentIntent.id);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      onError('Có lỗi xảy ra trong quá trình thanh toán');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <Lock className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-blue-900">Thanh toán an toàn với Stripe</h3>
        </div>
        <p className="text-sm text-blue-700 mt-2">
          Thông tin thẻ của bạn được mã hóa và bảo mật bởi Stripe
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-semibold text-gray-900">Tổng thanh toán:</span>
          <span className="text-xl font-bold text-black">{formatPrice(amount)}</span>
        </div>
        
        <PaymentElement 
          options={{
            layout: {
              type: 'accordion',
              defaultCollapsed: false,
              radios: false,
              spacedAccordionItems: true
            },
            fields: {
              billingDetails: {
                name: 'auto',
                email: 'auto',
                phone: 'auto',
                address: {
                  country: 'never',
                  line1: 'auto',
                  line2: 'auto',
                  city: 'auto',
                  state: 'auto',
                  postalCode: 'auto'
                }
              }
            }
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!stripe || !elements || isProcessing || loading}
        className="w-full bg-black text-white py-3 px-4 rounded-md font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
      >
        <CreditCard className="h-5 w-5 mr-2" />
        {isProcessing ? 'Đang xử lý...' : `Thanh toán ${formatPrice(amount)}`}
      </button>
      
      <div className="text-center">
        <p className="text-xs text-gray-500">
          Bằng cách thanh toán, bạn đồng ý với điều khoản sử dụng của chúng tôi
        </p>
      </div>
    </form>
  );
}

interface StripePaymentWrapperProps {
  clientSecret: string;
  amount: number;
  onSuccess: (paymentIntentId: string) => void;
  onError: (error: string) => void;
  loading?: boolean;
}

export default function StripePaymentWrapper({ 
  clientSecret, 
  amount, 
  onSuccess, 
  onError, 
  loading 
}: StripePaymentWrapperProps) {
  const options = {
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
      variables: {
        colorPrimary: '#000000',
        colorBackground: '#ffffff',
        colorText: '#1f2937',
        colorDanger: '#ef4444',
        fontFamily: 'system-ui, sans-serif',
        spacingUnit: '4px',
        borderRadius: '6px'
      },
      rules: {
        '.Input': {
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          padding: '12px',
        },
        '.Input:focus': {
          borderColor: '#000000',
          boxShadow: '0 0 0 1px #000000',
        },
        '.Label': {
          fontWeight: '500',
          marginBottom: '8px',
        }
      }
    }
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentForm
        clientSecret={clientSecret}
        amount={amount}
        onSuccess={onSuccess}
        onError={onError}
        loading={loading}
      />
    </Elements>
  );
}