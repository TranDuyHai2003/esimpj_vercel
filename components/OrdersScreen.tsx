"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Order, OrderFilters } from "@/types";
import { formatPhoneNumber } from "@/lib/utils";
import {
  ArrowLeft,
  Filter,
  X,
  Cpu,
  Calendar as CalendarIcon,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";

const initialFilterState: OrderFilters = {
  fromDate: new Date(new Date().setDate(new Date().getDate() - 7)),
  toDate: new Date(),
  status: undefined,
  orderCode: "",
  phoneNumber: "",
};

const FilterModal = ({
  initialFilters,
  onApplyFilters,
  onClose,
}: {
  initialFilters: OrderFilters;
  onApplyFilters: (filters: OrderFilters) => void;
  onClose: () => void;
}) => {
  const [filters, setFilters] = useState<OrderFilters>(initialFilters);

  const handleInputChange = (field: keyof OrderFilters, value: unknown) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleClear = () => {
    setFilters(initialFilterState);
    onApplyFilters(initialFilterState);
    toast.success("Filters cleared");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-sm w-full">
        <div className="relative p-4 border-b border-gray-200">
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                From:
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.fromDate.toISOString().split("T")[0]}
                  onChange={(e) =>
                    handleInputChange("fromDate", new Date(e.target.value))
                  }
                  className="w-full flex pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                To:
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.toDate.toISOString().split("T")[0]}
                  onChange={(e) =>
                    handleInputChange("toDate", new Date(e.target.value))
                  }
                  className="w-full flex pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="relative">
              <select
                value={filters.status || ""}
                onChange={(e) =>
                  handleInputChange(
                    "status",
                    (e.target.value as Order["status"]) || undefined
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Select status</option>
                <option value="success">Success</option>
                <option value="failed">Fail</option>
                <option value="waiting_payment">Waiting for payment</option>
                <option value="expired">Expired</option>
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
            </div>
            <input
              type="text"
              value={filters.orderCode}
              onChange={(e) => handleInputChange("orderCode", e.target.value)}
              placeholder="Enter order code"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <input
              type="text"
              value={filters.phoneNumber}
              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
              placeholder="Enter phone number"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3">
          <button
            onClick={handleClear}
            className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300"
          >
            Clear
          </button>
          <button
            onClick={() => onApplyFilters(filters)}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
          >
            Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default function OrdersScreen() {
  const { setCurrentScreen, orders, selectOrder } = useAppStore();

  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<OrderFilters>(initialFilterState);

  const applyFilters = useCallback(() => {
    let tempOrders = [...orders];
    const from = new Date(filters.fromDate);
    from.setHours(0, 0, 0, 0);
    const to = new Date(filters.toDate);
    to.setHours(23, 59, 59, 999);
    tempOrders = tempOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= from && orderDate <= to;
    });
    if (filters.status) {
      tempOrders = tempOrders.filter(
        (order) => order.status === filters.status
      );
    }
    if (filters.orderCode && filters.orderCode.trim() !== "") {
      tempOrders = tempOrders.filter((order) =>
        order.orderCode
          .toLowerCase()
          .includes(filters.orderCode!.toLowerCase().trim())
      );
    }
    if (filters.phoneNumber && filters.phoneNumber.trim() !== "") {
      tempOrders = tempOrders.filter((order) =>
        order.phoneNumber.number.includes(filters.phoneNumber!.trim())
      );
    }
    setFilteredOrders(tempOrders);
  }, [orders, filters]);

  useEffect(() => {
    applyFilters();
  }, [orders, filters, applyFilters]);

  const handleApplyFilters = (newFilters: OrderFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
    toast.success("Filters applied!");
  };

  const handleViewDetails = (order: Order) => {
    selectOrder(order);
    setCurrentScreen("order_detail");
  };

  const getStatusInfo = (status: Order["status"]) => {
    switch (status) {
      case "success":
        return {
          text: "Success",
          color: "text-green-500",
          dot: "bg-green-500",
        };
      case "failed":
        return { text: "Fail", color: "text-red-500", dot: "bg-red-500" };
      case "waiting_payment":
        return {
          text: "Waiting for payment",
          color: "text-blue-500",
          dot: "bg-blue-500",
        };
      case "expired":
        return { text: "Expired", color: "text-red-500", dot: "bg-red-500" };
      default:
        return { text: "Unknown", color: "text-gray-500", dot: "bg-gray-500" };
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-red-600 px-4 py-3 text-white sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen("buy_esim")}
            className="hover:opacity-80"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold">My ordered</h1>
          <div className="w-6 h-6"></div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <span className="font-semibold text-gray-700">
            Total: {filteredOrders.length}
          </span>
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <span>Filter</span>
            <Filter className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            return (
              <div
                key={order.id}
                onClick={() => handleViewDetails(order)}
                className="bg-white rounded-lg p-4 shadow-sm space-y-3 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Cpu className="w-8 h-8 text-yellow-500" />
                    <span className="font-semibold text-gray-800">
                      {formatPhoneNumber(order.phoneNumber.number)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${statusInfo.color}`}>
                      {statusInfo.text}
                    </span>
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${statusInfo.dot}`}
                    ></div>
                  </div>
                </div>

                <div className="flex justify-between items-end text-sm">
                  <div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Order code</p>
                        <p className="font-medium text-gray-700">
                          {order.orderCode}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Ordered date</p>
                        <p className="font-medium text-gray-700">
                          {new Date(order.createdAt).toLocaleTimeString(
                            "en-GB",
                            { hour: "2-digit", minute: "2-digit" }
                          )}{" "}
                          |{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GB"
                          )}
                        </p>
                      </div>
                    </div>
                    {(order.status === "waiting_payment" ||
                      order.status === "expired") &&
                      order.expiredAt && (
                        <div className="mt-1">
                          <p className="text-xs text-gray-500">Expired time</p>
                          <p className="font-medium text-gray-700">
                            {new Date(order.expiredAt).toLocaleTimeString(
                              "en-GB",
                              { hour: "2-digit", minute: "2-digit" }
                            )}{" "}
                            |{" "}
                            {new Date(order.expiredAt).toLocaleDateString(
                              "en-GB"
                            )}
                          </p>
                        </div>
                      )}
                  </div>
                  {order.status === "success" && (
                    <button className="bg-yellow-500 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-yellow-600">
                      Show QR Code
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showFilters && (
        <FilterModal
          initialFilters={filters}
          onApplyFilters={handleApplyFilters}
          onClose={() => setShowFilters(false)}
        />
      )}
    </div>
  );
}
