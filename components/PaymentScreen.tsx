"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { orderAPI, paymentAPI, phoneNumberAPI, simAPI } from "@/services/api";
import { Order } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Loader2,
  Clock,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";

export default function PaymentScreen() {
  const {
    setCurrentScreen,
    selectedPhoneNumber,
    selectedPackage,
    ekycData,
    getTotalAmount,
    addOrder,
    setCurrentOrder,
    setLoading,
  } = useAppStore();

  const [currentStep, setCurrentStep] = useState<
    "creating" | "payment_info" | "processing" | "success" | "failed"
  >("creating");
  const [order, setOrder] = useState<Order | null>(null);
  const [transactionId, setTransactionId] = useState<string>("");
  const [qrCode, setQrCode] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accounts] = useState(mockAccounts);
  const [selectedAccount, setSelectedAccount] = useState(accounts[0]);
  const handleCreateOrder = useCallback(async () => {
    if (!selectedPhoneNumber || !ekycData) {
      toast.error("Thiếu thông tin cần thiết");
      setCurrentScreen("buy_esim");
      return;
    }

    setLoading(true);
    try {
      // Giữ số điện thoại
      await phoneNumberAPI.block(selectedPhoneNumber.id);

      // Tạo đơn hàng
      const newOrder = await orderAPI.create({
        phoneNumberId: selectedPhoneNumber.id,
        packageId: selectedPackage?.id,
        ekycData,
      });

      setOrder(newOrder);
      addOrder(newOrder);
      setCurrentOrder(newOrder);

      setCurrentStep("payment_info");
      toast.success("Đã tạo đơn hàng thành công");
    } catch (error) {
      console.error("Lỗi tạo đơn hàng:", error);
      setError("Không thể tạo đơn hàng. Vui lòng thử lại.");
      setCurrentStep("failed");
    } finally {
      setLoading(false);
    }
  }, [
    selectedPhoneNumber,
    selectedPackage,
    ekycData,
    setLoading,
    setCurrentScreen,
    addOrder,
    setCurrentOrder,
  ]);

  useEffect(() => {
    if (currentStep === "creating") {
      handleCreateOrder();
    }
  }, [currentStep, handleCreateOrder]);

  const handlePayment = async () => {
    if (!order) return;

    setCurrentStep("processing");
    try {
      const paymentResult = await paymentAPI.process(order.id);

      if (paymentResult.success && paymentResult.transactionId) {
        setTransactionId(paymentResult.transactionId);
        // Kiểm tra trạng thái thanh toán
        await checkPaymentStatus(paymentResult.transactionId);
      } else {
        throw new Error(paymentResult.error || "Thanh toán thất bại");
      }
    } catch (error) {
      console.error("Lỗi thanh toán:", error);
      setError("Thanh toán thất bại. Vui lòng thử lại.");
      setCurrentStep("failed");
    }
  };

  const checkPaymentStatus = async (txId: string) => {
    try {
      const status = await paymentAPI.checkStatus(txId);

      if (status.status === "success") {
        // Đăng ký SIM và lấy mã QR
        const simResult = await simAPI.register(order!.id);

        if (simResult.success && simResult.qrCode) {
          setQrCode(simResult.qrCode);
          setCurrentStep("success");
          toast.success("Thanh toán thành công! eSIM của bạn đã sẵn sàng.");
        } else {
          throw new Error(simResult.error || "Không thể đăng ký SIM");
        }
      } else if (status.status === "failed") {
        throw new Error("Thanh toán đã bị từ chối");
      } else {
        // Thanh toán vẫn đang chờ xử lý, kiểm tra lại sau một khoảng thời gian
        setTimeout(() => checkPaymentStatus(txId), 3000);
      }
    } catch (error) {
      console.error("Lỗi kiểm tra trạng thái thanh toán:", error);
      setError("Không thể xác minh trạng thái thanh toán");
      setCurrentStep("failed");
    }
  };

  const handleDownloadQR = () => {
    if (qrCode) {
      const link = document.createElement("a");
      link.href = qrCode;
      link.download = `esim-qr-${order?.orderCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Đã tải mã QR thành công");
    }
  };

  const handleShareQR = () => {
    if (qrCode && navigator.share) {
      navigator.share({
        title: "Mã QR eSIM Metfone",
        text: `Mã QR eSIM của bạn cho đơn hàng ${order?.orderCode}`,
        url: qrCode,
      });
    } else {
      navigator.clipboard.writeText(qrCode);
      toast.success("Đã sao chép URL mã QR vào clipboard");
    }
  };

  const handleContinueShopping = () => {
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
    <div className="flex justify-between items-center py-3 border-b border-gray-200">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );

  const renderStep = () => {
    switch (currentStep) {
      case "creating":
        return (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Đang tạo đơn hàng
            </h2>
            <p className="text-gray-600">
              Vui lòng đợi trong khi chúng tôi xử lý đơn hàng của bạn...
            </p>
          </div>
        );

      case "payment_info":
        if (!order) return null;
        return (
          <div className="bg-white p-4 rounded-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Information detail
            </h2>
            <div className="space-y-0">
              <InfoRow label="Order code:" value={order.orderCode} />
              <InfoRow label="Phone number" value={order.phoneNumber.number} />
              <InfoRow label="Full name" value={order.user.name} />
              <InfoRow label="ID Number" value={order.user.idNumber} />
              <InfoRow label="Package" value={order.package?.name || "N/A"} />
              <InfoRow label="Phone model" value={"Iphone 15 pro"} />
            </div>
            <div className="flex justify-between items-center py-4">
              <span className="text-lg font-bold text-gray-900">
                Total prices
              </span>
              <span className="text-lg font-bold text-green-500">
                {formatCurrency(order.amount)}
              </span>
            </div>
            <div className="flex items-start space-x-2 text-gray-500 mt-2 text-sm">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <p>
                You need to complete the payment within 15 minutes. Otherwise,
                your order will expire.
              </p>
            </div>
          </div>
        );

      case "processing":
        return (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Đang xử lý thanh toán
            </h2>
            <p className="text-gray-600">
              Vui lòng đợi trong khi chúng tôi xử lý thanh toán của bạn...
            </p>
            <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Quá trình này có thể mất một vài giây</span>
            </div>
          </div>
        );

      case "success":
        return (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Thanh toán thành công!
            </h2>
            <p className="text-gray-600 mb-6">
              eSIM của bạn đã sẵn sàng. Đây là mã QR của bạn:
            </p>

            {qrCode && (
              <div className="mb-6 p-2 border rounded-lg inline-block">
                <img
                  src={qrCode}
                  alt="eSIM QR Code"
                  className="w-48 h-48 mx-auto"
                />
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleDownloadQR}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Tải xuống mã QR
              </button>
              <button
                onClick={handleShareQR}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Chia sẻ mã QR
              </button>
              <button
                onClick={handleContinueShopping}
                className="w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        );

      case "failed":
        return (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Thanh toán thất bại
            </h2>
            <p className="text-gray-600 mb-6">
              {error || "Đã xảy ra lỗi với thanh toán của bạn."}
            </p>

            <div className="space-y-3">
              <button
                onClick={() => setCurrentStep("payment_info")}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Thử lại
              </button>
              <button
                onClick={() => setCurrentScreen("buy_esim")}
                className="w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Quay lại
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`${
        isAccountModalOpen ? "touch-none" : ""
      } min-h-screen bg-gray-50 flex flex-col`}
    >
      {/* Header */}
      <div className="bg-red-700 text-white shadow-md">
        <div className="flex items-center justify-between p-4 max-w-md mx-auto">
          <button
            onClick={() => setCurrentScreen("ekyc")}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-semibold">Payment</h1>
          <div className="w-8"></div> {/* Spacer for alignment */}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow overflow-y-auto p-4">
        <div className="max-w-md mx-auto">{renderStep()}</div>
      </div>

      {/* Footer */}
      {currentStep === "payment_info" && order && (
        <div className="bg-white shadow-lg p-4 border-t border-gray-200">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <img
                      src="/aba-pay-logo.png"
                      alt="ABA PAY"
                      className="max-w-full max-h-full"
                    />
                  </div>
                  <span className="font-semibold">ABA PAY</span>
                </div>
                <p className="text-gray-600 text-sm mt-1">Savings Account</p>
                <p className="text-gray-800 font-mono text-sm">
                  000 123 569 | USD
                </p>
              </div>
              <button
                onClick={() => setIsAccountModalOpen(true)}
                className="text-red-600 font-semibold flex items-center"
              >
                Change <ChevronDown className="w-4 h-4 ml-1" />
              </button>
            </div>
            <AccountSelectionModal
              isOpen={isAccountModalOpen}
              onClose={() => setIsAccountModalOpen(false)}
              accounts={accounts}
              onSelectAccount={() => handleSelectAccount(selectedAccount)}
            />
            <button
              onClick={handlePayment}
              className="w-full bg-red-700 text-white py-3 rounded-lg font-bold hover:bg-red-800 transition-colors text-lg"
            >
              PAY {formatCurrency(order.amount)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const mockAccounts = [
  {
    id: "acc1",
    name: "Savings Account",
    number: "000 123 569 | USD",
    color: "red-400",
  },
  {
    id: "acc2",
    name: "Mobile Savings Account with ATM",
    number: "000 213 314 | USD",
    color: "green-500",
  },
  {
    id: "acc3",
    name: "Savings Account",
    number: "000 213 314 | USD",
    color: "sky-400",
  },
  {
    id: "acc4",
    name: "Savings Account",
    number: "000 213 314 | USD",
    color: "amber-400",
  },
];

type Account = (typeof mockAccounts)[0];

// --- Account Selection Modal Component ---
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
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/75" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-md rounded-t-2xl shadow-lg animate-slide-up">
        <div className="p-4">
          {/* Handle */}
          <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4"></div>

          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Paying with account:
          </h2>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {accounts.map((account) => (
              <div
                key={account.id}
                onClick={() => onSelectAccount(account)}
                className={`flex items-center p-3  border-l-8 border-${account.color} rounded-lg cursor-pointer`}
              >
                <div>
                  <p className="font-semibold text-gray-900">{account.name}</p>
                  <p className="text-sm text-gray-500 font-mono">
                    {account.number}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
