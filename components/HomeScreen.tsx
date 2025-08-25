"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { CheckCircle, Smartphone, Package, CreditCard } from "lucide-react";
import styles from "./styles/HomeScreen.module.scss"; // Import SCSS module

export default function HomeScreen() {
  const { setCurrentScreen, isFirstTimeAccess } = useAppStore();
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
    <div className={styles.screenContainer}>
      <div className={styles.mainContent}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerIconWrapper}>
            <Smartphone className={styles.icon} />
          </div>
          <h1 className={styles.title}>Metfone Services</h1>
          <p className={styles.subtitle}>
            Your trusted mobile service provider
          </p>
        </div>

        {/* Service Options */}
        <div className={styles.serviceOptions}>
          <div
            className={`${styles.serviceCard} ${styles.clickable}`}
            onClick={handleMetfoneService}
          >
            <div className={`${styles.cardIconWrapper} ${styles.active}`}>
              <Smartphone className={styles.icon} />
            </div>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>Buy Metfone eSIM</h3>
              <p className={styles.cardDescription}>
                Purchase eSIM cards quickly and conveniently
              </p>
            </div>
            <CheckCircle className={styles.cardCheckmark} />
          </div>

          <div className={`${styles.serviceCard} ${styles.disabled}`}>
            <div className={`${styles.cardIconWrapper} ${styles.inactive}`}>
              <Package className={styles.icon} />
            </div>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>Data Packages</h3>
              <p className={styles.cardDescription}>
                Coming soon - Purchase data packages
              </p>
            </div>
          </div>

          <div className={`${styles.serviceCard} ${styles.disabled}`}>
            <div className={`${styles.cardIconWrapper} ${styles.inactive}`}>
              <CreditCard className={styles.icon} />
            </div>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>Top-up Services</h3>
              <p className={styles.cardDescription}>
                Coming soon - Top-up your account
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <p>Powered by Metfone & ABA Bank</p>
        </div>

        {/* Terms and Conditions Modal */}
        {showTerms && (
          <div className={styles.modalOverlay}>
            <div className={styles.modalContainer}>
              <h3 className={styles.modalTitle}>Terms and Conditions</h3>
              <div className={styles.modalBody}>
                <p>By using this service, you agree to the following terms:</p>
                <ul>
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
                  Your personal information will be processed in accordance with
                  our Privacy Policy.
                </p>
              </div>
              <div className={styles.modalActions}>
                <button
                  onClick={handleDeclineTerms}
                  className={`${styles.button} ${styles.decline}`}
                >
                  Decline
                </button>
                <button
                  onClick={handleAcceptTerms}
                  className={`${styles.button} ${styles.accept}`}
                >
                  Accept
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
