"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { ArrowLeft, HelpCircle, Download, Share2 } from "lucide-react";
import { formatPhoneNumber } from "@/lib/utils";
import { Order } from "@/types";
import toast from "react-hot-toast";

export default function OrderDetailScreen() {
  const { setCurrentScreen, selectedOrder } = useAppStore();

  useEffect(() => {
    // Fallback in case the page is reloaded or no order is selected
    if (!selectedOrder) {
      setCurrentScreen("orders");
    }
  }, [selectedOrder, setCurrentScreen]);

  if (!selectedOrder) {
    return null; // Render nothing while redirecting
  }

  const getStatusInfo = (status: Order["status"]) => {
    switch (status) {
      case "success":
        return { text: "Success", color: "text-green-500" };
      case "failed":
        return { text: "Fail", color: "text-red-500" };
      case "waiting_payment":
        return { text: "Waiting for payment", color: "text-gray-800" };
      case "expired":
        return { text: "Expired", color: "text-red-500" };
      default:
        return { text: "Unknown", color: "text-gray-500" };
    }
  };

  const statusInfo = getStatusInfo(selectedOrder.status);

  const handleContinuePayment = () => {
    setCurrentScreen("payment");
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
    valueClassName = "text-gray-800 font-semibold",
  }: {
    label: string;
    value: string;
    valueClassName?: string;
  }) => (
    <div className="flex justify-between items-center text-sm">
      <p className="text-gray-500">{label}</p>
      <p className={`${valueClassName}`}>{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-red-600 px-4 py-3 text-white sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen("orders")}
            className="hover:opacity-80"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold">Details</h1>
          <div className="w-6 h-6"></div> {/* Placeholder for alignment */}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          {/* Top Section: Full Name and Order Code */}
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-500">Full name</p>
              <p className="font-bold text-lg text-gray-800 uppercase">
                {selectedOrder.user.name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">
                Order Code: {selectedOrder.orderCode}
              </p>
              {selectedOrder.status === "success" && (
                <button className="flex items-center gap-1 text-xs text-gray-500 mt-1 hover:text-black">
                  Help <HelpCircle className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-dashed border-gray-300 my-4"></div>

          {/* Details Section */}
          <div className="space-y-3">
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
              valueClassName="text-green-500 font-semibold"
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
              valueClassName={`${statusInfo.color} font-semibold`}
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

          {/* Conditional Content based on status */}

          {/* SUCCESS State */}
          {selectedOrder.status === "success" && selectedOrder.qrCode && (
            <div className="mt-6 text-center">
              <img
                src={selectedOrder.qrCode}
                alt="eSIM QR Code"
                className="mx-auto w-48 h-48 object-contain"
              />
              <div className="flex justify-center items-center space-x-12 mt-4">
                <button
                  onClick={handleDownloadQR}
                  className="flex flex-col items-center text-gray-600 hover:text-black"
                >
                  <Download className="w-7 h-7" />
                </button>
                <button
                  onClick={handleShareQR}
                  className="flex flex-col items-center text-gray-600 hover:text-black"
                >
                  <Share2 className="w-7 h-7" />
                </button>
              </div>
            </div>
          )}

          {/* WAITING FOR PAYMENT State */}
          {selectedOrder.status === "waiting_payment" && (
            <div className="mt-8">
              <button
                onClick={handleContinuePayment}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold uppercase hover:bg-red-700 transition-colors"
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
