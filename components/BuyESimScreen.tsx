'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { phoneNumberAPI, packageAPI, limitAPI } from '@/services/api';
import { PhoneNumber, Package } from '@/types';
import { formatCurrency, formatPhoneNumber, isValidPhoneNumber } from '@/lib/utils';
import { 
  ArrowLeft, 
  Search, 
  Clock, 
  Package as PackageIcon,
  CheckCircle,
  Loader2,
  HelpCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import DeviceCheckModal from './DeviceCheckModal';

export default function BuyESimScreen() {
  const {
    setCurrentScreen,
    isFirstTimeAccess,
    deviceCheck,
    phoneNumbers,
    packages,
    selectedPhoneNumber,
    selectedPackage,
    setPhoneNumbers,
    setPackages,
    selectPhoneNumber,
    selectPackage,
    getTotalAmount,
    getDailyPurchaseCount,
    getPendingOrdersCount,
    setLoading,
    setError
  } = useAppStore();

  const [showDeviceCheck, setShowDeviceCheck] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState(1);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [searchResults, setSearchResults] = useState<PhoneNumber[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAllNumbers, setShowAllNumbers] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Check device compatibility for first-time users
  useEffect(() => {
    if (isFirstTimeAccess && !deviceCheck) {
      setShowDeviceCheck(true);
    }
  }, [isFirstTimeAccess, deviceCheck]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [numbers, packagesData] = await Promise.all([
        phoneNumberAPI.getRecommended(),
        packageAPI.getAvailable()
      ]);
      
      setPhoneNumbers(numbers);
      setPackages(packagesData);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load phone numbers and packages');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim() && minPrice === 1 && maxPrice === 1000) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await phoneNumberAPI.search({
        searchTerm: searchTerm.trim(),
        minPrice,
        maxPrice
      });
      setSearchResults(results);
      
      if (results.length === 0) {
        toast.error('No phone numbers found matching your criteria');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search phone numbers');
    } finally {
      setIsSearching(false);
    }
  };

  const handlePhoneNumberSelect = (number: PhoneNumber) => {
    selectPhoneNumber(number);
    toast.success(`Selected: ${formatPhoneNumber(number.number)}`);
  };

  const handlePackageSelect = (pkg: Package) => {
    selectPackage(pkg);
    toast.success(`Selected package: ${pkg.name}`);
  };

  const handleNext = async () => {
    if (!selectedPhoneNumber) {
      toast.error('Please select a phone number');
      return;
    }

    // Check limits
    try {
      const [dailyLimit, pendingLimit] = await Promise.all([
        limitAPI.checkDailyLimit(),
        limitAPI.checkPendingLimit()
      ]);

      if (!dailyLimit.canPurchase) {
        toast.error('You have exceeded the limit of 5 SIM purchases per day. Please visit the nearest Metfone showroom for support.');
        return;
      }

      if (!pendingLimit.canCreateOrder) {
        toast.error('You have reached the limit of 5 pending orders. Please complete an existing order before placing a new one.');
        return;
      }

      // Proceed to EKYC
      setCurrentScreen('ekyc');
    } catch (error) {
      console.error('Limit check error:', error);
      toast.error('Failed to verify purchase limits');
    }
  };

  const handleDeviceCheckContinue = () => {
    setShowDeviceCheck(false);
  };

  const handleDeviceCheckClose = () => {
    setShowDeviceCheck(false);
    setCurrentScreen('home');
  };

  const getRecommendedNumbers = () => {
    const grouped = phoneNumbers.reduce((acc, number) => {
      if (!acc[number.group]) acc[number.group] = [];
      acc[number.group].push(number);
      return acc;
    }, {} as Record<number, PhoneNumber[]>);

    return Object.entries(grouped).map(([group, numbers]) => ({
      group: parseInt(group),
      numbers: numbers.slice(0, 5).sort((a, b) => a.price - b.price)
    })).sort((a, b) => a.group - b.group);
  };

  const allNumbers = showAllNumbers ? phoneNumbers : getRecommendedNumbers();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen('home')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Buy Metfone eSIM</h1>
          <button
            onClick={() => setCurrentScreen('orders')}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            My Orders
          </button>
        </div>
      </div>

      <div className="p-4 max-w-md mx-auto">
        {/* Search Section */}
        <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Phone Numbers</h2>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter Number
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter phone number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Price ($)
                </label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(Number(e.target.value))}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Similar Available Phone Numbers</h3>
            <div className="space-y-2">
              {searchResults.slice(0, 30).map((number) => (
                <div
                  key={number.id}
                  onClick={() => handlePhoneNumberSelect(number)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedPhoneNumber?.id === number.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {formatPhoneNumber(number.number)}
                      </p>
                      <p className="text-sm text-gray-600">Group {number.group}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(number.price)}
                      </p>
                      {selectedPhoneNumber?.id === number.id && (
                        <CheckCircle className="w-5 h-5 text-blue-600 ml-auto mt-1" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Numbers */}
        <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recommended for You</h3>
            <button
              onClick={() => setShowAllNumbers(!showAllNumbers)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {showAllNumbers ? 'Show Less' : 'View All'}
            </button>
          </div>

          {showAllNumbers ? (
            <div className="space-y-2">
              {phoneNumbers.map((number) => (
                <div
                  key={number.id}
                  onClick={() => handlePhoneNumberSelect(number)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedPhoneNumber?.id === number.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {formatPhoneNumber(number.number)}
                      </p>
                      <p className="text-sm text-gray-600">Group {number.group}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(number.price)}
                      </p>
                      {selectedPhoneNumber?.id === number.id && (
                        <CheckCircle className="w-5 h-5 text-blue-600 ml-auto mt-1" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {getRecommendedNumbers().map(({ group, numbers }) => (
                <div key={group}>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Group {group}</h4>
                  <div className="space-y-2">
                    {numbers.map((number) => (
                      <div
                        key={number.id}
                        onClick={() => handlePhoneNumberSelect(number)}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedPhoneNumber?.id === number.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatPhoneNumber(number.number)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatCurrency(number.price)}
                            </p>
                            {selectedPhoneNumber?.id === number.id && (
                              <CheckCircle className="w-5 h-5 text-blue-600 ml-auto mt-1" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Packages */}
        <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Packages (Optional)</h3>
          <div className="space-y-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => handlePackageSelect(pkg)}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedPackage?.id === pkg.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <PackageIcon className="w-4 h-4 text-gray-600" />
                      <h4 className="font-medium text-gray-900">{pkg.name}</h4>
                      {selectedPackage?.id === pkg.id && (
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{pkg.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{pkg.data}</span>
                      <span>•</span>
                      <span>{pkg.validity}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(pkg.price)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total and Next Button */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
            <span className="text-xl font-bold text-blue-600">
              {formatCurrency(getTotalAmount())}
            </span>
          </div>

          <button
            onClick={handleNext}
            disabled={!selectedPhoneNumber}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>

          <div className="mt-3 text-center text-sm text-gray-500">
            <p>Daily purchases: {getDailyPurchaseCount()}/5</p>
            <p>Pending orders: {getPendingOrdersCount()}/5</p>
          </div>
        </div>
      </div>

      {/* Device Check Modal */}
      <DeviceCheckModal
        isOpen={showDeviceCheck}
        onClose={handleDeviceCheckClose}
        onContinue={handleDeviceCheckContinue}
      />
    </div>
  );
}
