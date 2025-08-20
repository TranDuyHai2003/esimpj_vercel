'use client';

import { useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ekycAPI } from '@/services/api';
import { EKYCData } from '@/types';
import { 
  ArrowLeft, 
  Camera, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  Loader2,
  User,
  CreditCard,
} from 'lucide-react';
import PassportIcon from '@/components/icons/PassportIcon';
import toast from 'react-hot-toast';

export default function EkycScreen() {
  const {
    setCurrentScreen,
    ekycStep,
    ekycData,
    setEkycStep,
    setEkycData,
    selectedPhoneNumber,
    selectedPackage,
    getTotalAmount
  } = useAppStore();

  const [idType, setIdType] = useState<'id_card' | 'passport' | null>(null);
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [portraitImage, setPortraitImage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedData, setDetectedData] = useState<{
    fullName: string;
    idNumber: string;
    dateOfBirth: string;
    address: string;
  } | null>(null);
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    match: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleIdTypeSelect = (type: 'id_card' | 'passport') => {
    setIdType(type);
    setEkycStep('front_photo');
  };

  const handleImageCapture = (type: 'front' | 'back' | 'portrait') => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = 'image/*';
      fileInputRef.current.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const result = e.target?.result as string;
            if (type === 'front') {
              setFrontImage(result);
              handleDocumentDetection(result);
            } else if (type === 'back') {
              setBackImage(result);
              setEkycStep('portrait');
            } else if (type === 'portrait') {
              setPortraitImage(result);
              handleFaceVerification();
            }
          };
          reader.readAsDataURL(file);
        }
      };
      fileInputRef.current.click();
    }
  };

  const handleDocumentDetection = async (image: string) => {
    if (!idType) return;

    setIsProcessing(true);
    try {
      const result = await ekycAPI.detectDocument(image, idType);
      
      if (result.success && result.data) {
        setDetectedData(result.data);
        
        // Check ID number with Metfone
        const idCheck = await ekycAPI.checkIdNumber(result.data.idNumber);
        
        if (idCheck.subscriptionCount >= 5) {
          toast.error('This ID number has already registered 5 Metfone subscriptions. Please visit a Metfone showroom for assistance.');
          return;
        }
        
        setEkycStep('back_photo');
      } else {
        toast.error(result.error || 'Failed to detect document information. Please try again.');
      }
    } catch (error) {
      console.error('Document detection error:', error);
      toast.error('Failed to process document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFaceVerification = async () => {
    if (!frontImage || !portraitImage) return;

    setIsProcessing(true);
    try {
      const result = await ekycAPI.verifyFace(frontImage, portraitImage);
      setVerificationResult(result);
      
      if (result.success && result.match) {
        setEkycStep('verification');
      } else {
        toast.error('Face verification failed. Please try again.');
      }
    } catch (error) {
      console.error('Face verification error:', error);
      toast.error('Failed to verify face. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleContinue = () => {
    if (!detectedData || !idType) return;

    const ekycData: EKYCData = {
      idType,
      frontImage,
      backImage: idType === 'id_card' ? backImage : undefined,
      portraitImage,
      fullName: detectedData.fullName,
      idNumber: detectedData.idNumber,
      dateOfBirth: detectedData.dateOfBirth,
      address: detectedData.address,
    };

    setEkycData(ekycData);
    setCurrentScreen('payment');
  };

  const handleRetry = () => {
    setEkycStep('id_type' as any);
    setFrontImage('');
    setBackImage('');
    setPortraitImage('');
    setDetectedData(null);
    setVerificationResult(null);
  };

  const renderStep = () => {
    switch (ekycStep) {
      case 'id_type':
        return (
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Select ID Type</h2>
            <div className="space-y-4">
              <button
                onClick={() => handleIdTypeSelect('id_card')}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="flex items-center justify-center space-x-3">
                  <CreditCard className="w-8 h-8 text-gray-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Cambodian ID Card</h3>
                    <p className="text-sm text-gray-600">National identification card</p>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => handleIdTypeSelect('passport')}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="flex items-center justify-center space-x-3">
                  <PassportIcon width={30} height={30}/>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Passport</h3>
                    <p className="text-sm text-gray-600">International passport</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        );

      case 'front_photo':
        return (
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Capture Front of {idType === 'id_card' ? 'ID Card' : 'Passport'}
            </h2>
            <p className="text-gray-600 mb-6">
              Please take a clear photo of the front side of your {idType === 'id_card' ? 'ID card' : 'passport'}
            </p>
            
            {frontImage ? (
              <div className="mb-6">
                <img 
                  src={frontImage} 
                  alt="Front document" 
                  className="w-full max-w-sm mx-auto rounded-lg border"
                />
                {isProcessing && (
                  <div className="mt-4 flex items-center justify-center space-x-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <span className="text-blue-600">Processing document...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-6">
                <div className="w-48 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg mx-auto flex items-center justify-center">
                  <Camera className="w-12 h-12 text-gray-400" />
                </div>
              </div>
            )}
            
            <div className="flex space-x-3">
              <button
                onClick={() => handleImageCapture('front')}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {frontImage ? 'Retake Photo' : 'Take Photo'}
              </button>
            </div>
          </div>
        );

      case 'back_photo':
        return (
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Capture Back of ID Card
            </h2>
            <p className="text-gray-600 mb-6">
              Please take a clear photo of the back side of your ID card
            </p>
            
            {backImage ? (
              <div className="mb-6">
                <img 
                  src={backImage} 
                  alt="Back document" 
                  className="w-full max-w-sm mx-auto rounded-lg border"
                />
              </div>
            ) : (
              <div className="mb-6">
                <div className="w-48 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg mx-auto flex items-center justify-center">
                  <Camera className="w-12 h-12 text-gray-400" />
                </div>
              </div>
            )}
            
            <div className="flex space-x-3">
              <button
                onClick={() => handleImageCapture('back')}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
              >
                {backImage ? 'Retake Photo' : 'Take Photo'}
              </button>
            </div>
          </div>
        );

      case 'portrait':
        return (
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Capture Your Portrait</h2>
            <p className="text-gray-600 mb-6">
              Please take a clear photo of your face for verification
            </p>
            
            {portraitImage ? (
              <div className="mb-6">
                <img 
                  src={portraitImage} 
                  alt="Portrait" 
                  className="w-48 h-48 mx-auto rounded-full border object-cover"
                />
                {isProcessing && (
                  <div className="mt-4 flex items-center justify-center space-x-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <span className="text-blue-600">Verifying face...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-6">
                <div className="w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-full mx-auto flex items-center justify-center">
                  <User className="w-16 h-16 text-gray-400" />
                </div>
              </div>
            )}
            
            <div className="flex space-x-3">
              <button
                onClick={() => handleImageCapture('portrait')}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {portraitImage ? 'Retake Photo' : 'Take Photo'}
              </button>
            </div>
          </div>
        );

      case 'verification':
        return (
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Complete</h2>
            
            {verificationResult?.match ? (
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-green-600 font-medium mb-2">Identity verification successful!</p>
                <p className="text-gray-600 text-sm">
                  Your identity has been verified successfully. You can now proceed to payment.
                </p>
              </div>
            ) : (
              <div className="mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
                <p className="text-red-600 font-medium mb-2">Verification failed</p>
                <p className="text-gray-600 text-sm">
                  Please try again with clearer photos.
                </p>
              </div>
            )}
            
            <div className="flex space-x-3">
              {verificationResult?.match ? (
                <button
                  onClick={handleContinue}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleRetry}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700"
                >
                  Try Again
                </button>
              )}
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
            onClick={() => setCurrentScreen('buy_esim')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Identity Verification</h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4 max-w-md mx-auto">
        {/* Progress Indicator */}
        <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700">Step {ekycStep === 'id_type' ? 1 : ekycStep === 'front_photo' ? 2 : ekycStep === 'back_photo' ? 3 : ekycStep === 'portrait' ? 4 : 5} of 5</span>
            <span className="text-sm text-gray-500">
              {Math.round((ekycStep === 'id_type' ? 1 : ekycStep === 'front_photo' ? 2 : ekycStep === 'back_photo' ? 3 : ekycStep === 'portrait' ? 4 : 5) / 5 * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: `${(ekycStep === 'id_type' ? 1 : ekycStep === 'front_photo' ? 2 : ekycStep === 'back_photo' ? 3 : ekycStep === 'portrait' ? 4 : 5) / 5 * 100}%` 
              }}
            ></div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          {renderStep()}
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg p-4 mt-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Phone Number:</span>
              <span className="font-medium">{selectedPhoneNumber?.number}</span>
            </div>
            {selectedPackage && (
              <div className="flex justify-between">
                <span className="text-gray-600">Package:</span>
                <span className="font-medium">{selectedPackage.name}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-blue-600">${getTotalAmount()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
      />
    </div>
  );
}
