"use client";

import { useState, useEffect, useCallback, useRef } from "react"; // Thêm useRef
import { useAppStore } from "@/store/useAppStore";
import { phoneNumberAPI, packageAPI, limitAPI } from "@/services/api";
import { PhoneNumber, Package } from "@/types";
import { formatCurrency, formatPhoneNumber } from "@/lib/utils";
import {
  ArrowLeft,
  Info,
  Cpu,
  CheckCircle,
  Loader2,
  ChevronDown,
  ChevronLeft, // Thêm icon
  ChevronRight, // Thêm icon
} from "lucide-react";
import toast from "react-hot-toast";
import DeviceCheckModal from "./DeviceCheckModal";

// Component for "Buy Metfone eSIM" tab content
const BuyEsimTabContent = () => {
  const {
    setCurrentScreen,
    phoneNumbers,
    packages,
    selectedPhoneNumber,
    selectedPackage,
    selectPhoneNumber,
    selectPackage,
    getTotalAmount,
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState(1);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [searchResults, setSearchResults] = useState<PhoneNumber[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAllNumbers, setShowAllNumbers] = useState(false);
  const packagesScrollRef = useRef<HTMLDivElement>(null); // Tạo ref cho vùng cuộn

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const results = await phoneNumberAPI.search({
        searchTerm: searchTerm.trim(),
        minPrice,
        maxPrice,
      });
      if (results.length === 0) {
        toast.error(
          "Could not found phone number is similar to your searching phone number."
        );
        const randomResults = await phoneNumberAPI.getRecommended();
        setSearchResults(randomResults.slice(0, 30));
      } else {
        setSearchResults(results.slice(0, 30));
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to search phone numbers");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleNext = async () => {
    if (!selectedPhoneNumber) {
      toast.error("Please select a phone number");
      return;
    }
    try {
      const [dailyLimit, pendingLimit] = await Promise.all([
        limitAPI.checkDailyLimit(),
        limitAPI.checkPendingLimit(),
      ]);

      if (!dailyLimit.canPurchase) {
        toast.error(
          "You have purchased exceeded limit of 5 SIMs. Please visit the nearest Metfone showroom for support."
        );
        return;
      }

      if (!pendingLimit.canCreateOrder) {
        toast.error(
          "You have reached the limit of 5 pending orders waiting for payment at the same time. Please complete an existing order before placing a new one."
        );
        return;
      }
      setCurrentScreen("ekyc");
    } catch (error) {
      console.error("Limit check error:", error);
      toast.error("Failed to verify purchase limits");
    }
  };

  const handlePackageScroll = (direction: "left" | "right") => {
    if (packagesScrollRef.current) {
      const container = packagesScrollRef.current;
      const firstItem = container.children[0] as HTMLElement;
      if (!firstItem) return;

      // Scroll by the width of two items + gap
      const itemWidth = firstItem.offsetWidth;
      const gap = parseInt(getComputedStyle(container).gap);
      const scrollAmount = itemWidth * 2 + gap;

      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const displayedNumbers =
    searchResults.length > 0 ? searchResults : phoneNumbers;

  return (
    <>
      {/* Add pb-28 to prevent content from being hidden by the fixed footer */}
      <div className="px-4 space-y-4 pb-28">
        {/* Phone Number Search Section */}
        <div className="bg-white rounded-lg p-4">
          <p className="text-gray-600 mb-2 text-sm">
            Enter the phone number you want to search
          </p>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter number"
                className="flex-1 px-4 py-2 border text-gray-600 border-gray-200 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <Cpu className="w-8 h-8 text-yellow-500" />
            </div>
            <div>
              <div className=" text-sm mb-1 flex gap-2">
                Choose a price range:
                <p className="text-green-600">${minPrice}</p> to{" "}
                <p className="text-green-600">${maxPrice}</p>
              </div>
              {/* Custom Range Slider Container */}
              <div className="relative h-4 flex items-center">
                <div className="relative w-full h-1 bg-gray-600 rounded-full">
                  <div
                    className="absolute top-0 bottom-0 bg-gray-600 rounded-full"
                    style={{
                      left: `${(minPrice / 1000) * 100}%`,
                      right: `${100 - (maxPrice / 1000) * 100}%`,
                    }}
                  ></div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="1000"
                  value={minPrice}
                  onChange={(e) =>
                    setMinPrice(Math.min(Number(e.target.value), maxPrice - 1))
                  }
                  className="absolute w-full h-2 bg-transparent appearance-none cursor-pointer z-10 custom-slider"
                />
                <input
                  type="range"
                  min="1"
                  max="1000"
                  value={maxPrice}
                  onChange={(e) =>
                    setMaxPrice(Math.max(Number(e.target.value), minPrice + 1))
                  }
                  className="absolute w-full h-2 bg-transparent appearance-none cursor-pointer z-10 custom-slider"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
          >
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Search"
            )}
          </button>
          <button
            onClick={() => setCurrentScreen("orders")}
            className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700"
          >
            My ordered
          </button>
        </div>

        {/* Recommended Numbers / Search Results */}
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">
              {searchResults.length > 0
                ? "Similar available phone number"
                : "Recommend for you"}
            </h3>
            <span className="text-sm text-gray-500 whitespace-nowrap">
              Total: {displayedNumbers.length}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(showAllNumbers
              ? displayedNumbers
              : displayedNumbers.slice(0, 6)
            ).map((number) => (
              <div
                key={number.id}
                onClick={() => selectPhoneNumber(number)}
                className={`relative p-2 border rounded-lg cursor-pointer text-center transition-all ${
                  selectedPhoneNumber?.id === number.id
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between items-center pb-2">
                  <p className="text-[8px] text-gray-500">Phone number</p>
                  <p className="text-green-600 font-bold text-sm">
                    ${number.price}
                  </p>
                </div>
                <p className="text-xs flex justify-start text-gray-900">
                  {formatPhoneNumber(number.number)}
                </p>
                {selectedPhoneNumber?.id === number.id && (
                  <CheckCircle className="w-4 h-4 text-white bg-red-500 rounded-full absolute -top-1 -right-1" />
                )}
              </div>
            ))}
          </div>
          {displayedNumbers.length > 6 && (
            <button
              onClick={() => setShowAllNumbers(!showAllNumbers)}
              className="w-full mt-3 text-red-600 hover:text-red-700 text-sm font-medium flex items-center justify-center"
            >
              {showAllNumbers ? "View Less" : "View all"}
              <ChevronDown
                className={`w-4 h-4 ml-1 transition-transform ${
                  showAllNumbers ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>

        {/* Packages */}
        <div className=" rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-800">Packages</h3>
          <div className="relative flex items-center">
            <button
              onClick={() => handlePackageScroll("left")}
              className="absolute left-[-30px] top-1/2 -translate-y-1/2 z-10"
            >
              <ChevronLeft className="w-8 h-8 text-gray-400 hover:text-gray-600" />
            </button>
            <div
              ref={packagesScrollRef}
              className="flex gap-3 pt-3 overflow-x-scroll overflow-y-auto scroll-smooth snap-x snap-mandatory"
              style={{ scrollbarWidth: "none" }}
            >
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => selectPackage(pkg)}
                  className={`relative flex-shrink-0 w-[48%] pt-2 p-3 border rounded-xl cursor-pointer snap-start ${
                    selectedPackage?.id === pkg.id
                      ? "border-red-500"
                      : "border-gray-200"
                  }`}
                  style={{
                    background:
                      "linear-gradient(to top right, #8A2BE2, #A020F0)",
                  }}
                >
                  <div className="text-white">
                    <h4 className="font-bold text-lg">DataOsja</h4>
                    <p className="text-sm font-medium">{pkg.name}</p>
                    <p className="mt-2 text-base font-bold">
                      ${pkg.price} = {pkg.data}
                    </p>
                  </div>
                  {selectedPackage?.id === pkg.id && (
                    <CheckCircle className="w-5 h-5 text-white bg-red-500 rounded-full absolute -top-2 -right-2" />
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={() => handlePackageScroll("right")}
              className="absolute right-[-28px] top-1/2 -translate-y-1/2 z-10"
            >
              <ChevronRight className="w-8 h-8 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Total and Next Button Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white p-3 border-t border-gray-200 shadow-lg z-20">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div>
            <span className="text-gray-600">Total prices:</span>
            <span className="text-xl font-bold text-black ml-2">
              $
              {getTotalAmount()
                .toLocaleString("en-US", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })
                .replace(".", ",")}
            </span>
          </div>
          <button
            onClick={handleNext}
            disabled={!selectedPhoneNumber}
            className="bg-red-600 text-white py-2 px-10 rounded-lg font-semibold hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
};

// Component for "Mobile Services" tab content
const MobileServicesTabContent = () => {
  const { packages } = useAppStore();

  const packageDetails = {
    "Data Osja Weekly 1": {
      iconBg: "bg-red-500",
      label: "Weekly 1",
      size: "1.5GB",
      details: "8GB - 60 Mins - 60 SMS",
    },
    "Data Osja Weekly 1.5": {
      iconBg: "bg-green-500",
      label: "Weekly 1.5",
      size: "15GB",
      details: "15GB - 100 Mins - 100 SMS",
    },
    "Data Osja Monthly 4": {
      iconBg: "bg-yellow-500",
      label: "Monthly 4",
      size: "25GB",
      details: "25GB - 5000 Mins - 5000 SMS",
    },
    "Data Osja Monthly 6": {
      iconBg: "bg-purple-500",
      label: "Monthly 6",
      size: "50GB",
      details: "50GB - 5000 Mins - 5000 SMS",
    },
    "Data Osja Monthly 10": {
      iconBg: "bg-blue-500",
      label: "Monthly 10",
      size: "100GB",
      details: "100GB - 5 Mins - 200 Mins - 200 SMS",
    },
  };

  return (
    // Add pb-24 to prevent content from being hidden by the fixed footer
    <div className="p-4 space-y-3 pb-24">
      {packages.map((pkg) => {
        const details = packageDetails[
          pkg.name as keyof typeof packageDetails
        ] || {
          iconBg: "bg-gray-500",
          label: "Package",
          size: pkg.data,
          details: pkg.description,
        };
        return (
          <div
            key={pkg.id}
            className="bg-white rounded-lg p-3 flex items-center space-x-4 shadow-sm cursor-pointer hover:bg-gray-50"
          >
            <div
              className={`flex-shrink-0 w-16 h-16 rounded-lg ${details.iconBg} text-white flex flex-col items-center justify-center font-bold text-center leading-tight`}
            >
              <span className="text-lg">${pkg.price}</span>
              <span className="text-xs">{details.label}</span>
              <span className="text-sm">{details.size}</span>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800">{pkg.name}</h4>
              <p className="text-xs text-gray-500">{details.details}</p>
              <p className="text-sm font-bold text-yellow-600 mt-1">
                ${pkg.price.toFixed(2)} / {pkg.validity}
              </p>
            </div>
          </div>
        );
      })}
      {/* Footer with disabled Next button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white p-4 border-t border-gray-200">
        <button
          disabled
          className="w-full bg-gray-300 text-gray-500 py-3 rounded-lg font-semibold cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// Main Component
export default function BuyESimScreen() {
  const {
    setCurrentScreen,
    isFirstTimeAccess,
    setFirstTimeAccess,
    deviceCheck,
    setPhoneNumbers,
    setPackages,
    setLoading,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState("mobile_services"); // Default to 'buy_esim'
  const [showDeviceCheck, setShowDeviceCheck] = useState(false);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [numbers, packagesData] = await Promise.all([
        phoneNumberAPI.getRecommended(),
        packageAPI.getAvailable(),
      ]);
      setPhoneNumbers(numbers);
      setPackages(packagesData);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Failed to load initial data");
    } finally {
      setLoading(false);
    }
  }, [setLoading, setPhoneNumbers, setPackages]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    console.log(isFirstTimeAccess, "first");
    if (isFirstTimeAccess && !deviceCheck) {
      setShowDeviceCheck(true);
      setFirstTimeAccess(false);
    }
  }, [isFirstTimeAccess, deviceCheck]);

  const handleDeviceCheckContinue = () => setShowDeviceCheck(false);
  const handleDeviceCheckClose = () => setShowDeviceCheck(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-red-600 px-4 py-3 text-white sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen("home")}
            className="hover:opacity-80"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold">Metfone Services</h1>
          <button>
            <Info className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Welcome and Service Tabs */}
      <div className="px-4 py-3 z-10">
        <span className="text-[#37738d] font-medium">Welcome, Mean Mai</span>
        <div className="flex items-center justify-center mb-3">
          <div className="flex mt-2 bg-red-600 rounded-lg w-full">
            <button
              onClick={() => setActiveTab("mobile_services")}
              className={`flex-1 px-3 py-2 text-sm font-medium transition-all ${
                activeTab !== "mobile_services"
                  ? "rounded-lg text-white border border-red-600"
                  : "rounded-lg bg-white text-red-600 border-3 border-red-600"
              }`}
            >
              Mobile Services
            </button>
            <button
              onClick={() => setActiveTab("buy_esim")}
              className={`flex-1 px-3 py-2  text-sm font-medium transition-all ${
                activeTab !== "buy_esim"
                  ? "rounded-lg text-white border border-red-600"
                  : "rounded-lg bg-white text-red-600 border-3 border-red-600"
              }`}
            >
              Buy Metfone eSIM
            </button>
          </div>
        </div>
        {activeTab === "buy_esim" && (
          <div
            onClick={() => {
              console.log(showDeviceCheck, "show");
              setShowDeviceCheck(true);
            }}
            className="flex justify-end items-center space-x-1 text-[#37738d] text-sm"
          >
            <span>eSIM supported devices</span>
            <button className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
              ?
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "buy_esim" ? (
        <BuyEsimTabContent />
      ) : (
        <MobileServicesTabContent />
      )}

      <DeviceCheckModal
        isOpen={showDeviceCheck}
        onClose={handleDeviceCheckClose}
        onContinue={handleDeviceCheckContinue}
      />
    </div>
  );
}
