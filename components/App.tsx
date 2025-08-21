"use client";

import { useAppStore } from "@/store/useAppStore";
import HomeScreen from "./HomeScreen";
import BuyESimScreen from "./BuyESimScreen";
import EkycScreen from "./EkycScreen";
import PaymentScreen from "./PaymentScreen";
import OrdersScreen from "./OrdersScreen";
import OrderDetailScreen from "./OrderDetailScreen"; // Import màn hình mới

export default function App() {
  const { currentScreen, isLoading, error } = useAppStore();

  const renderScreen = () => {
    switch (currentScreen) {
      case "home":
        return <HomeScreen />;
      case "buy_esim":
        return <BuyESimScreen />;
      case "ekyc":
        return <EkycScreen />;
      case "payment":
        return <PaymentScreen />;
      case "orders":
        return <OrdersScreen />;
      case "order_detail": // Thêm case để render màn hình chi tiết
        return <OrderDetailScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Loading...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
          <div className="flex items-center space-x-2">
            <span className="text-red-600">⚠</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {renderScreen()}
    </div>
  );
}
