"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Order, OrderFilters } from "@/types";
import { formatPhoneNumber } from "@/lib/utils";
import { ArrowLeft, Filter, X, Cpu, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./styles/OrderScreen.module.scss"; // Import SCSS module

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
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <div className={styles.datePickers}>
            <div className={styles.formGroup}>
              <label className={styles.label}>From:</label>
              <input
                type="date"
                value={filters.fromDate.toISOString().split("T")[0]}
                onChange={(e) =>
                  handleInputChange("fromDate", new Date(e.target.value))
                }
                className={styles.formInput}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>To:</label>
              <input
                type="date"
                value={filters.toDate.toISOString().split("T")[0]}
                onChange={(e) =>
                  handleInputChange("toDate", new Date(e.target.value))
                }
                className={styles.formInput}
              />
            </div>
          </div>
          <div className={styles.inputs}>
            <div className={styles.selectWrapper}>
              <select
                value={filters.status || ""}
                onChange={(e) =>
                  handleInputChange(
                    "status",
                    (e.target.value as Order["status"]) || undefined
                  )
                }
                className={styles.formSelect}
              >
                <option value="">Select status</option>
                <option value="success">Success</option>
                <option value="failed">Fail</option>
                <option value="waiting_payment">Waiting for payment</option>
                <option value="expired">Expired</option>
              </select>
              <ChevronDown className={styles.icon} />
            </div>
            <input
              type="text"
              value={filters.orderCode}
              onChange={(e) => handleInputChange("orderCode", e.target.value)}
              placeholder="Enter order code"
              className={styles.formInput}
            />
            <input
              type="text"
              value={filters.phoneNumber}
              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
              placeholder="Enter phone number"
              className={styles.formInput}
            />
          </div>
          <button onClick={onClose} className={styles.closeButton}>
            <X className={styles.icon} />
          </button>
        </div>
        <div className={styles.modalFooter}>
          <button
            onClick={handleClear}
            className={`${styles.button} ${styles.clear}`}
          >
            Clear
          </button>
          <button
            onClick={() => onApplyFilters(filters)}
            className={`${styles.button} ${styles.search}`}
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
          color: styles.statusSuccess,
          dot: styles.dotSuccess,
        };
      case "failed":
        return {
          text: "Fail",
          color: styles.statusFailed,
          dot: styles.dotFailed,
        };
      case "waiting_payment":
        return {
          text: "Waiting for payment",
          color: styles.statusWaiting,
          dot: styles.dotWaiting,
        };
      case "expired":
        return {
          text: "Expired",
          color: styles.statusExpired,
          dot: styles.dotExpired,
        };
      default:
        return {
          text: "Unknown",
          color: styles.statusUnknown,
          dot: styles.dotUnknown,
        };
    }
  };

  return (
    <div className={styles.screenContainer}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={() => setCurrentScreen("buy_esim")}
            className={styles.headerButton}
          >
            <ArrowLeft className={styles.icon} />
          </button>
          <h1 className={styles.headerTitle}>My ordered</h1>
          <div className={styles.headerPlaceholder}></div>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.filterBar}>
          <span className={styles.totalCount}>
            Total: {filteredOrders.length}
          </span>
          <button
            onClick={() => setShowFilters(true)}
            className={styles.filterButton}
          >
            <span>Filter</span>
            <Filter className={styles.icon} />
          </button>
        </div>

        <div className={styles.orderList}>
          {filteredOrders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            return (
              <div
                key={order.id}
                onClick={() => handleViewDetails(order)}
                className={styles.orderCard}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.phoneInfo}>
                    <Cpu className={styles.icon} />
                    <span className={styles.phoneNumber}>
                      {formatPhoneNumber(order.phoneNumber.number)}
                    </span>
                  </div>
                  <div className={styles.statusInfo}>
                    <span
                      className={`${styles.statusText} ${statusInfo.color}`}
                    >
                      {statusInfo.text}
                    </span>
                    <div
                      className={`${styles.statusDot} ${statusInfo.dot}`}
                    ></div>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.details}>
                    <div className={styles.detailGroup}>
                      <div className={styles.detailItem}>
                        <p className={styles.label}>Order code</p>
                        <p className={styles.value}>{order.orderCode}</p>
                      </div>
                      <div className={styles.detailItem}>
                        <p className={styles.label}>Ordered date</p>
                        <p className={styles.value}>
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
                        <div
                          className={`${styles.expiredInfo} ${styles.detailItem}`}
                        >
                          <p className={styles.label}>Expired time</p>
                          <p className={styles.value}>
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
                    <button className={styles.qrButton}>Show QR Code</button>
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
