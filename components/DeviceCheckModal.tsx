'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ekycAPI } from '@/services/api';
import { Smartphone, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface DeviceCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export default function DeviceCheckModal({ isOpen, onClose, onContinue }: DeviceCheckModalProps) {
  const { setDeviceCheck, setLoading } = useAppStore();
  const [deviceModel, setDeviceModel] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    isSupported: boolean;
    deviceModel: string;
    os: 'ios' | 'android' | 'unknown';
  } | null>(null);

  const handleCheckDevice = async () => {
    if (!deviceModel.trim()) {
      toast.error('Please enter your device model');
      return;
    }

    setIsChecking(true);
    try {
      const result = await ekycAPI.checkDevice(deviceModel);
      setCheckResult(result);
      setDeviceCheck(result);
      
      if (result.isSupported) {
        toast.success('Device is compatible with eSIM!');
      } else {
        toast.error('Device may not support eSIM. Please check with your device manufacturer.');
      }
    } catch (error) {
      toast.error('Failed to check device compatibility');
      console.error('Device check error:', error);
    } finally {
      setIsChecking(false);
    }
  };

  const handleContinue = () => {
    if (checkResult?.isSupported) {
      onContinue();
    } else {
      toast.error('Please ensure your device supports eSIM before continuing');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Check eSIM Supported Device
            </h3>
            <p className="text-sm text-gray-600">
              Verify if your device supports eSIM technology
            </p>
          </div>

          {/* Device Model Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Device Model
            </label>
            <input
              type="text"
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              placeholder="e.g., iPhone 14, Samsung Galaxy S23"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isChecking}
            />
          </div>

          {/* Check Result */}
          {checkResult && (
            <div className="mb-6 p-4 rounded-lg border">
              <div className="flex items-center space-x-3">
                {checkResult.isSupported ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${checkResult.isSupported ? 'text-green-800' : 'text-red-800'}`}>
                    {checkResult.isSupported ? 'Device Supported' : 'Device Not Supported'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {checkResult.deviceModel} ({checkResult.os.toUpperCase()})
                  </p>
                </div>
              </div>
              
              {!checkResult.isSupported && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    Your device may not support eSIM. Please check with your device manufacturer or visit a Metfone showroom for assistance.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isChecking}
            >
              Cancel
            </button>
            
            {!checkResult ? (
              <button
                onClick={handleCheckDevice}
                disabled={isChecking || !deviceModel.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  'Check Device'
                )}
              </button>
            ) : (
              <button
                onClick={handleContinue}
                disabled={!checkResult.isSupported}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            )}
          </div>

          {/* Help Text */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              Most modern smartphones support eSIM. If you're unsure, you can continue and we'll guide you through the process.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
