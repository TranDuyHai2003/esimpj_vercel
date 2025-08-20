'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { orderAPI, paymentAPI, phoneNumberAPI, simAPI } from '@/services/api';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  ArrowLeft, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Clock,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaymentScreen() {
  const {
    setCurrentScreen,
    selectedPhoneNumber,
    selectedPackage,
    ekycData,
    getTotalAmount,
    addOrder,
    setCurrentOrder,
    setLoading
  } = useAppStore();

  const [currentStep, setCurrentStep] = useState<'creating' | 'payment_info' | 'processing' | 'success' | 'failed'>('creating');
  const [order, setOrder] = useState<Order | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<{
    accountNumber: string;
    accountName: string;
    amount: number;
    description: string;
  } | null>(null);
  const [transactionId, setTransactionId] = useState<string>('');
  const [qrCode, setQrCode] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleCreateOrder = useCallback(async () => {
    if (!selectedPhoneNumber || !ekycData) {
      toast.error('Missing required information');
      setCurrentScreen('buy_esim');
      return;
    }

    setLoading(true);
    try {
      // Block phone number
      await phoneNumberAPI.block(selectedPhoneNumber.id);

      // Create order
      const newOrder = await orderAPI.create({
        phoneNumberId: selectedPhoneNumber.id,
        packageId: selectedPackage?.id,
        ekycData
      });

      setOrder(newOrder);
      addOrder(newOrder);
      setCurrentOrder(newOrder);

      // Get payment account info
      const paymentAccountInfo = await paymentAPI.getAccountInfo(getTotalAmount());
      setPaymentInfo(paymentAccountInfo);

      setCurrentStep('payment_info');
      toast.success('Order created successfully');
    } catch (error) {
      console.error('Order creation error:', error);
      setError('Failed to create order. Please try again.');
      setCurrentStep('failed');
    } finally {
      setLoading(false);
    }
  }, [selectedPhoneNumber, selectedPackage, ekycData, setLoading, setCurrentScreen, addOrder, setCurrentOrder, getTotalAmount, setError]);

  useEffect(() => {
    if (currentStep === 'creating') {
      handleCreateOrder();
    }
  }, [currentStep, handleCreateOrder]);

  const handlePayment = async () => {
    if (!order) return;

    setCurrentStep('processing');
    try {
      const paymentResult = await paymentAPI.process(order.id);
      
      if (paymentResult.success && paymentResult.transactionId) {
        setTransactionId(paymentResult.transactionId);
        
        // Check payment status
        await checkPaymentStatus(paymentResult.transactionId);
      } else {
        throw new Error(paymentResult.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setError('Payment failed. Please try again.');
      setCurrentStep('failed');
    }
  };

  const checkPaymentStatus = async (txId: string) => {
    try {
      const status = await paymentAPI.checkStatus(txId);
      
      if (status.status === 'success') {
        // Register SIM and get QR code
        const simResult = await simAPI.register(order!.id);
        
        if (simResult.success && simResult.qrCode) {
          setQrCode(simResult.qrCode);
          setCurrentStep('success');
          toast.success('Payment successful! Your eSIM is ready.');
        } else {
          throw new Error(simResult.error || 'Failed to register SIM');
        }
      } else if (status.status === 'failed') {
        throw new Error('Payment was declined');
      } else {
        // Payment still pending, check again after delay
        setTimeout(() => checkPaymentStatus(txId), 2000);
      }
    } catch (error) {
      console.error('Payment status check error:', error);
      setError('Failed to verify payment status');
      setCurrentStep('failed');
    }
  };

  const handleDownloadQR = () => {
    if (qrCode) {
      const link = document.createElement('a');
      link.href = qrCode;
      link.download = `esim-qr-${order?.orderCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR Code downloaded successfully');
    }
  };

  const handleShareQR = () => {
    if (qrCode && navigator.share) {
      navigator.share({
        title: 'Metfone eSIM QR Code',
        text: `Your eSIM QR Code for order ${order?.orderCode}`,
        url: qrCode
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(qrCode);
      toast.success('QR Code URL copied to clipboard');
    }
  };

  const handleContinueShopping = () => {
    setCurrentScreen('buy_esim');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'creating':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Creating Order</h2>
            <p className="text-gray-600">Please wait while we process your order...</p>
          </div>
        );

      case 'payment_info':
        return (
          <div>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Information</h2>
              <p className="text-gray-600">Complete your payment to receive your eSIM</p>
            </div>

            {paymentInfo && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Number:</span>
                    <span className="font-mono font-medium">{paymentInfo.accountNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Name:</span>
                    <span className="font-medium">{paymentInfo.accountName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-bold text-blue-600">{formatCurrency(paymentInfo.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Description:</span>
                    <span className="font-medium text-sm">{paymentInfo.description}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800 mb-1">Important</h3>
                  <p className="text-sm text-yellow-700">
                    Please complete the payment within 15 minutes. Your order will expire if payment is not completed on time.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handlePayment}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Pay Now
            </button>
          </div>
        );

      case 'processing':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h2>
            <p className="text-gray-600">Please wait while we process your payment...</p>
            <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>This may take a few moments</span>
            </div>
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">Your eSIM is ready. Here&apos;s your QR code:</p>

            {qrCode && (
              <div className="mb-6">
                <img 
                  src={qrCode} 
                  alt="eSIM QR Code" 
                  className="w-48 h-48 mx-auto border rounded-lg"
                />
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleDownloadQR}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Download QR Code
              </button>
              <button
                onClick={handleShareQR}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Share QR Code
              </button>
              <button
                onClick={handleContinueShopping}
                className="w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Continue Shopping
              </button>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">How to install eSIM:</h3>
              <ol className="text-sm text-blue-800 space-y-1 text-left">
                <li>1. Go to Settings &gt; Cellular/Mobile Data</li>
                <li>2. Tap &quot;Add Cellular Plan&quot; or &quot;Add eSIM&quot;</li>
                <li>3. Scan the QR code above</li>
                <li>4. Follow the on-screen instructions</li>
              </ol>
            </div>
          </div>
        );

      case 'failed':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-6">{error || 'Something went wrong with your payment.'}</p>

            <div className="space-y-3">
              <button
                onClick={() => setCurrentStep('payment_info')}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => setCurrentScreen('buy_esim')}
                className="w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Back to Shopping
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen('ekyc')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Payment</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4 max-w-md mx-auto">
        {/* Main Content */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          {renderStep()}
        </div>

        {/* Order Summary */}
        {order && currentStep !== 'creating' && currentStep !== 'processing' && (
          <div className="bg-white rounded-lg p-4 mt-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order Code:</span>
                <span className="font-mono font-medium">{order.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone Number:</span>
                <span className="font-medium">{order.phoneNumber.number}</span>
              </div>
              {order.package && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Package:</span>
                  <span className="font-medium">{order.package.name}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-blue-600">{formatCurrency(order.amount)}</span>
              </div>
              {transactionId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-mono text-xs">{transactionId}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
