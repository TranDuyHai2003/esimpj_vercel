"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { paymentAPI, simAPI } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Loader2,
  AlertCircle,
  ChevronDown,
  Download,
  Share2,
  HelpCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import styles from "./styles/PaymentScreen.module.scss";
import QrCodeImage from "./public/images/QR_Code_Example.svg";
import AbaLogoImage from "./public/images/ABA_Logo.png";
const mockAccounts = [
  {
    id: "acc1",
    name: "Savings Account",
    number: "000 123 569 | USD",
    color: styles.borderRed,
  },
  {
    id: "acc2",
    name: "Mobile Savings Account with ATM",
    number: "000 213 314 | USD",
    color: styles.borderGreen,
  },
];
type Account = (typeof mockAccounts)[0];

const FailureModal = ({
  isOpen,
  onClose,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  message: string;
}) => {
  if (!isOpen) return null;
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.failureModalContainer}>
        <AlertTriangle className={styles.failureIcon} />
        <h2 className={styles.failureTitle}>Failed</h2>
        <p className={styles.failureMessage}>{message}</p>
        <button onClick={onClose} className={styles.failureButton}>
          OK
        </button>
      </div>
    </div>
  );
};

export default function PaymentScreen() {
  const {
    setCurrentScreen,
    currentOrder,
    paymentSource,
    setEkycStep,
    resetEkycProgress,
    selectedPackage,
  } = useAppStore();
  const [currentStep, setCurrentStep] = useState<
    "payment_info" | "processing" | "success"
  >("payment_info");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string>("");
  const [qrCode, setQrCode] = useState<string>("");
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accounts] = useState(mockAccounts);
  const [selectedAccount, setSelectedAccount] = useState(accounts[0]);
  console.log(currentOrder, "currentOrder");
  console.log(selectedPackage, "selectedPackage");
  const handlePayment = async () => {
    if (!currentOrder) return;

    setCurrentStep("processing");
    try {
      const paymentResult = await paymentAPI.process(currentOrder.id);

      if (paymentResult.success && paymentResult.transactionId) {
        setTransactionId(paymentResult.transactionId);
        resetEkycProgress();
        await checkPaymentStatus(paymentResult.transactionId);
      } else {
        // Per screenshot and scenario, show a popup on failure
        throw new Error(
          "The ordered phone number unsuccessful. Please try again!"
        );
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Payment Error:", error);
      setPaymentError(error.message || "An unexpected error occurred.");
      setCurrentStep("payment_info"); // Return to info screen to show popup over it
    }
  };

  const checkPaymentStatus = async (txId: string) => {
    try {
      const status = await paymentAPI.checkStatus(txId);

      if (status.status === "success") {
        const simResult = await simAPI.register(currentOrder!.id);

        if (simResult.success && simResult.qrCode) {
          setQrCode(simResult.qrCode);
          setCurrentStep("success");
          toast.success("Payment successful! Your eSIM is ready.");
        } else {
          throw new Error(simResult.error || "Could not register the SIM.");
        }
      } else if (status.status === "failed") {
        throw new Error(
          "The ordered phone number unsuccessful. Please try again!"
        );
      } else {
        setTimeout(() => checkPaymentStatus(txId), 3000);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Check Status Error:", error);
      setPaymentError(error.message || "Could not verify payment status.");
      setCurrentStep("payment_info");
    }
  };

  const handleDownloadQR = () => {
    if (qrCode) {
      const link = document.createElement("a");
      link.href = qrCode;
      link.download = `esim-qr-${currentOrder?.orderCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("QR Code downloaded successfully");
    }
  };

  const handleShareQR = async () => {
    if (qrCode && navigator.share) {
      try {
        await navigator.share({
          title: "Metfone eSIM QR Code",
          text: `Your eSIM QR code for order ${currentOrder?.orderCode}`,
          url: qrCode,
        });
        // This part will only be reached if the share was successful
        // You can add a success toast here if desired.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        // Check if the error is an AbortError, which indicates the user canceled the share
        if (error.name !== "AbortError") {
          // Fallback for when sharing fails for other reasons
          navigator.clipboard.writeText(qrCode);
          toast.success("QR Code URL copied to clipboard");
        }
        // If it is an AbortError, do nothing, as the user intentionally closed the dialog.
      }
    } else if (qrCode) {
      // Fallback for browsers that do not support the Web Share API
      navigator.clipboard.writeText(qrCode);
      toast.success("QR Code URL copied to clipboard");
    }
  };
  const handleSuccessOK = () => {
    setCurrentScreen("buy_esim");
  };
  const handleSelectAccount = (account: Account) => {
    setSelectedAccount(account);
    setIsAccountModalOpen(false);
  };

  const InfoRow = ({
    label,
    value,
  }: {
    label: string;
    value: string | undefined;
  }) => (
    <div className={styles.infoRow}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );

  const renderContent = () => {
    switch (currentStep) {
      case "payment_info":
        if (!currentOrder) return null;
        return (
          <div>
            <div className={styles.infoContainer}>
              <h2 className={styles.infoTitle}>Information detail</h2>
              <div>
                <InfoRow label="Order code:" value={currentOrder.orderCode} />
                <InfoRow
                  label="Phone number"
                  value={currentOrder.phoneNumber.number}
                />
                <InfoRow label="Full name" value={currentOrder.user.name} />
                <InfoRow label="ID Number" value={currentOrder.user.idNumber} />
                {currentOrder.package?.name && (
                  <InfoRow label="Package" value={currentOrder.package?.name} />
                )}
              </div>
              <div className={styles.totalPriceRow}>
                <span className={styles.label}>Total prices</span>
                <span className={styles.value}>
                  {formatCurrency(currentOrder.amount)}
                </span>
              </div>
            </div>
            <div className={styles.infoBox} style={{ padding: "10px 0px" }}>
              <AlertCircle fill="gray" color="white" className={styles.icon} />
              <p style={{ fontSize: "13px" }}>
                You need to complete the payment within 15 minutes. <br />{" "}
                Otherwise, your order will expire.
              </p>
            </div>
          </div>
        );
      case "processing":
        return (
          <div className={styles.processingContainer}>
            <Loader2 className={styles.loaderIcon} />
            <h2 className={styles.processingTitle}>Processing Payment</h2>
            <p className={styles.processingText}>
              Please wait while we process your transaction...
            </p>
          </div>
        );
      case "success":
        return (
          <div className={styles.successContainer}>
            <button className={styles.helpButton}>
              Help
              <HelpCircle
                fill="#202b3d"
                color="white"
                className={styles.icon}
              />
            </button>

            <CheckCircle className={styles.successIcon} />
            <h2 className={styles.successTitle}>Successfully</h2>
            <p className={styles.successText}>
              Scan below QR code to install eSIM number{" "}
              {currentOrder?.phoneNumber.number} into your devices
            </p>
            {qrCode && (
              <div className={styles.qrCodeWrapper}>
                <img
                  src={QrCodeImage.src}
                  alt="eSIM QR Code"
                  className={styles.qrImage}
                />
              </div>
            )}
            <p className={styles.serialNumber}>
              Serial number:{currentOrder?.phoneNumber.number}
            </p>
            <div className={styles.actionsContainer}>
              <button
                onClick={handleDownloadQR}
                className={styles.actionButton}
              >
                <Download className={styles.icon} />
              </button>
              <button onClick={handleShareQR} className={styles.actionButton}>
                <Share2 className={styles.icon} />
              </button>
            </div>
            <div className={styles.infoBox}>
              <AlertCircle className={styles.icon} />
              <p>
                Your eSIM phone number is activated and validity until
                dd/mm/yyyy
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`${styles.screenContainer} ${
        currentStep === "success" ? styles.successBackground : ""
      }`}
    >
      <FailureModal
        isOpen={!!paymentError}
        onClose={() => setPaymentError(null)}
        message={paymentError || "An error occurred."}
      />
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={() => {
              if (currentStep === "payment_info") {
                if (paymentSource === "order_detail") {
                  setCurrentScreen("order_detail");
                } else {
                  setEkycStep("info_review");
                  setCurrentScreen("ekyc");
                }
              } else {
                setCurrentScreen("buy_esim");
              }
            }}
            className={styles.headerButton}
          >
            <ArrowLeft />
          </button>
          <h1 className={styles.headerTitle}>Payment</h1>
          <div className={styles.headerSpacer}></div>
        </div>
      </div>
      <div className={styles.mainContent}>
        <div className={styles.contentWrapper}>{renderContent()}</div>
      </div>
      {currentOrder && (
        <div className={styles.footer}>
          <div className={styles.footerWrapper}>
            {currentStep === "payment_info" && (
              <>
                <div className={styles.accountInfo}>
                  <div className={styles.details}>
                    <div className={styles.logoWrapper}>
                      <img
                        src={AbaLogoImage.src}
                        alt="ABA PAY"
                        className={styles.logo}
                      />
                      <span className={styles.name}>ABA PAY</span>
                    </div>
                    <p className={styles.accountName}>{selectedAccount.name}</p>
                    <p className={styles.accountNumber}>
                      {selectedAccount.number}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAccountModalOpen(true)}
                    className={styles.changeButton}
                  >
                    Change <ChevronDown className={styles.icon} />
                  </button>
                </div>
                <button onClick={handlePayment} className={styles.payButton}>
                  PAY {formatCurrency(currentOrder.amount)}
                </button>
              </>
            )}
            {currentStep === "success" && (
              <button onClick={handleSuccessOK} className={styles.okButton}>
                OK
              </button>
            )}
          </div>
        </div>
      )}
      <AccountSelectionModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        accounts={accounts}
        onSelectAccount={handleSelectAccount}
      />
    </div>
  );
}

const AccountSelectionModal = ({
  isOpen,
  onClose,
  accounts,
  onSelectAccount,
}: {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  onSelectAccount: (account: Account) => void;
}) => {
  if (!isOpen) return null;
  return (
    <div className={`${styles.modalOverlay} ${styles.modalBottom}`}>
      <div className={styles.accountModalBackdrop} onClick={onClose}></div>
      <div className={styles.accountModalContainer}>
        <div className={styles.dragHandle}></div>
        <h2 className={styles.accountModalTitle}>Paying with account:</h2>
        <div className={styles.accountList}>
          {accounts.map((account) => (
            <div
              key={account.id}
              onClick={() => onSelectAccount(account)}
              className={`${styles.accountItem} ${account.color}`}
            >
              <div className={styles.accountItemDetails}>
                <p className={styles.name}>{account.name}</p>
                <p className={styles.number}>{account.number}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
