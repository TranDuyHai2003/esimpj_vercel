"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { CheckCircle, Smartphone, Package, CreditCard } from "lucide-react";

export default function HomeScreen() {
  const { setCurrentScreen, isFirstTimeAccess, setFirstTimeAccess } =
    useAppStore();
  const [showTerms, setShowTerms] = useState(false);

  const handleMetfoneService = () => {
    if (isFirstTimeAccess) {
      setShowTerms(true);
    } else {
      setCurrentScreen("buy_esim");
    }
  };

  const handleAcceptTerms = () => {
    setShowTerms(false);
    setCurrentScreen("buy_esim");
  };

  const handleDeclineTerms = () => {
    setShowTerms(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Metfone Services
          </h1>
          <p className="text-gray-600">Your trusted mobile service provider</p>
        </div>

        {/* Service Options */}
        <div className="space-y-4 mb-8">
          <div
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={handleMetfoneService}
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  Buy Metfone eSIM
                </h3>
                <p className="text-sm text-gray-600">
                  Purchase eSIM cards quickly and conveniently
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 opacity-50">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-gray-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Data Packages</h3>
                <p className="text-sm text-gray-600">
                  Coming soon - Purchase data packages
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 opacity-50">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-gray-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Top-up Services</h3>
                <p className="text-sm text-gray-600">
                  Coming soon - Top-up your account
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Powered by Metfone & ABA Bank</p>
        </div>

        {/* Terms and Conditions Modal */}
        {showTerms && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Terms and Conditions
                </h3>

                <div className="text-sm text-gray-600 space-y-3 mb-6">
                  <p>
                    By using this service, you agree to the following terms:
                  </p>
                  <ul className="list-disc list-inside space-y-2">
                    <li>
                      You must be 18 years or older to purchase eSIM services
                    </li>
                    <li>Valid identification is required for all purchases</li>
                    <li>Maximum 5 successful SIM purchases per day</li>
                    <li>Maximum 5 pending orders at any time</li>
                    <li>
                      Orders expire after 15 minutes if payment is not completed
                    </li>
                    <li>All purchases are final and non-refundable</li>
                    <li>Metfone reserves the right to modify these terms</li>
                  </ul>
                  <p>
                    Your personal information will be processed in accordance
                    with our Privacy Policy.
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handleDeclineTerms}
                    className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Decline
                  </button>
                  <button
                    onClick={handleAcceptTerms}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Accept
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
