"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { ArrowLeft, HelpCircle, Download, Share2 } from "lucide-react";
import { formatPhoneNumber } from "@/lib/utils";
import { Order } from "@/types";
import toast from "react-hot-toast";
import styles from "./styles/OrderDetailScreen.module.scss"; // Import SCSS module

export default function OrderDetailScreen() {
  const { setCurrentScreen, selectedOrder, setCurrentOrder, setPaymentSource } =
    useAppStore();

  useEffect(() => {
    if (!selectedOrder) {
      setCurrentScreen("orders");
    }
  }, [selectedOrder, setCurrentScreen]);

  if (!selectedOrder) {
    return null;
  }

  const getStatusInfo = (status: Order["status"]) => {
    switch (status) {
      case "success":
        return { text: "Success", className: styles.statusSuccess };
      case "failed":
        return { text: "Fail", className: styles.statusFailed };
      case "waiting_payment":
        return { text: "Waiting for payment", className: styles.statusWaiting };
      case "expired":
        return { text: "Expired", className: styles.statusExpired };
      default:
        return { text: "Unknown", className: styles.statusUnknown };
    }
  };

  const statusInfo = getStatusInfo(selectedOrder.status);

  const handleContinuePayment = () => {
    if (selectedOrder) {
      // Gọi action mới và truyền vào đơn hàng đang được chọn
      setCurrentOrder(selectedOrder);
      setPaymentSource("order_detail");
      setCurrentScreen("payment");
    } else {
      // Xử lý trường hợp không có đơn hàng nào được chọn (phòng lỗi)
      toast.error("No order selected!");
    }
  };

  const handleDownloadQR = () => {
    toast.success("Downloading QR Code...");
  };

  const handleShareQR = () => {
    toast("Sharing QR Code...");
  };

  const DetailRow = ({
    label,
    value,
    valueClassName = "",
  }: {
    label: string;
    value: string;
    valueClassName?: string;
  }) => (
    <div className={styles.detailRow}>
      <p className={styles.label}>{label}</p>
      <p className={`${styles.value} ${valueClassName}`}>{value}</p>
    </div>
  );

  return (
    <div className={styles.screenContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={() => setCurrentScreen("orders")}
            className={styles.headerButton}
          >
            <ArrowLeft className={styles.icon} />
          </button>
          <h1 className={styles.headerTitle}>Details</h1>
          <div className={styles.headerPlaceholder}></div>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        <div className={styles.card}>
          {/* Top Section */}
          <div className={styles.cardTopSection}>
            <div>
              <p className={styles.cardHeaderLabel}>Full name</p>
              <p className={styles.userName}>{selectedOrder.user.name}</p>
            </div>
            <div className={styles.orderCode}>
              <p className={styles.code}>
                Order Code: {selectedOrder.orderCode}
              </p>
              {selectedOrder.status === "success" && (
                <button className={styles.helpButton}>
                  Help{" "}
                  <HelpCircle
                    fill="#202b3d"
                    color="white"
                    className={styles.icon}
                  />
                </button>
              )}
            </div>
          </div>

          <div className={styles.divider}></div>

          {/* Details Section */}
          <div className={styles.detailsSection}>
            <DetailRow label="ID number" value={selectedOrder.user.idNumber} />
            <DetailRow
              label="DOB"
              value={new Date(
                selectedOrder.user.dateOfBirth
              ).toLocaleDateString("en-GB")}
            />
            <DetailRow
              label="Phone number"
              value={formatPhoneNumber(selectedOrder.phoneNumber.number)}
            />
            <DetailRow
              label="Amount"
              value={`$${selectedOrder.amount.toFixed(2)}`}
              valueClassName={styles.statusSuccess}
            />
            {selectedOrder.package && (
              <DetailRow label="Package" value={selectedOrder.package.name} />
            )}
            <DetailRow
              label="Ordered date"
              value={`${new Date(selectedOrder.createdAt).toLocaleTimeString(
                "en-GB",
                { hour: "2-digit", minute: "2-digit" }
              )} ${new Date(selectedOrder.createdAt).toLocaleDateString(
                "en-GB"
              )}`}
            />
            <DetailRow
              label="Status"
              value={statusInfo.text}
              valueClassName={statusInfo.className}
            />
            {selectedOrder.status === "waiting_payment" &&
              selectedOrder.expiredAt && (
                <DetailRow
                  label="Expired time"
                  value={`${new Date(
                    selectedOrder.expiredAt
                  ).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })} ${new Date(selectedOrder.expiredAt).toLocaleDateString(
                    "en-GB"
                  )}`}
                />
              )}
            {selectedOrder.status === "success" && (
              <>
                {selectedOrder.paymentDate && (
                  <DetailRow
                    label="Payment date"
                    value={`${new Date(
                      selectedOrder.paymentDate
                    ).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })} ${new Date(
                      selectedOrder.paymentDate
                    ).toLocaleDateString("en-GB")}`}
                  />
                )}
                {selectedOrder.transactionId && (
                  <DetailRow
                    label="Transaction ID"
                    value={selectedOrder.transactionId}
                  />
                )}
              </>
            )}
          </div>

          {/* SUCCESS State */}
          {selectedOrder.status === "success" && selectedOrder.qrCode && (
            <div className={styles.qrSection}>
              <img
                src={selectedOrder.qrCode}
                alt="eSIM QR Code"
                className={styles.qrImage}
              />
              <div className={styles.qrActions}>
                <button
                  onClick={handleDownloadQR}
                  className={styles.qrActionButton}
                >
                  <Download className={styles.icon} />
                </button>
                <button
                  onClick={handleShareQR}
                  className={styles.qrActionButton}
                >
                  <Share2 className={styles.icon} />
                </button>
              </div>
            </div>
          )}

          {/* WAITING FOR PAYMENT State */}
          {selectedOrder.status === "waiting_payment" && (
            <div className={styles.continueButtonContainer}>
              <button
                onClick={handleContinuePayment}
                className={styles.continueButton}
              >
                Continue
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
