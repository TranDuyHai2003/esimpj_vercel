"use client";

import { useAppStore } from "@/store/useAppStore";
import HomeScreen from "./HomeScreen";
import BuyESimScreen from "./BuyESimScreen";
import EkycScreen from "./EkycScreen";
import PaymentScreen from "./PaymentScreen";
import OrderScreen from "./OrderScreen";
import OrderDetailScreen from "./OrderDetailScreen";
import styles from "./styles/App.module.scss"; // 1. Import tệp SCSS module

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
        return <OrderScreen />;
      case "order_detail":
        return <OrderDetailScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    // 2. Thay thế các lớp Tailwind bằng các lớp từ object styles
    <div className={styles.container}>
      {isLoading && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingBox}>
            <div className={styles.spinner}></div>
            <span className={styles.loadingText}>Loading...</span>
          </div>
        </div>
      )}

      {error && (
        <div className={styles.errorBox}>
          <div className={styles.errorContent}>
            <span className={styles.errorIcon}>⚠</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {renderScreen()}
    </div>
  );
}
