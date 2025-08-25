"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import ClipboardSearchIcon from "./public/icons/ClipboardSearchIcon";
import styles from "./styles/DeviceCheckModal.module.scss"; // Import SCSS module

interface DeviceCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

const supportedDevices = [
  { model: "iPhone X", devices: "Smartphones", version: "XS/X" },
  { model: "iPhone 11", devices: "Smartphones", version: "11/Pro/Promax" },
  { model: "iPhone 12", devices: "Smartphones", version: "12/Pro/Promax" },
  { model: "iPhone 13", devices: "Smartphones", version: "13/Pro/Promax" },
  { model: "iPhone 14", devices: "Smartphones", version: "14/Pro/Promax" },
  { model: "iPhone 15", devices: "Smartphones", version: "15/Pro/Promax" },
  { model: "iPhone 16", devices: "Smartphones", version: "16/Pro/Promax" },
  { model: "iPad Mini", devices: "Tablets", version: "5th generation" },
  { model: "iPad Air", devices: "Tablets", version: "4th generation" },
  { model: "iPad Pro", devices: "Tablets", version: "3rd generation" },
  { model: "Galaxy Tab S6", devices: "Tablets", version: "S6, S6 Lite" },
];

export default function DeviceCheckModal({
  isOpen,
  onContinue,
  onClose,
}: DeviceCheckModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    if (isOpen) {
      // Lưu lại vị trí cuộn hiện tại
      const scrollY = window.scrollY;

      // Áp dụng style để khóa cuộn
      document.body.classList.add("modal-open");
      document.body.style.top = `-${scrollY}px`;

      // Trả về hàm dọn dẹp để khôi phục khi modal đóng hoặc component unmount
      return () => {
        document.body.classList.remove("modal-open");
        document.body.style.top = "";
        window.scrollTo(0, scrollY); // Khôi phục lại vị trí cuộn
      };
    }
  }, [isOpen]); // Chỉ chạy khi isOpen thay đổi

  if (!isOpen) return null;

  const filteredDevices = supportedDevices.filter((device) =>
    device.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div
      className={`${styles.modalOverlay} ${styles.overscrollContain}`}
      onClick={onClose} // Khi click vào đây, gọi hàm onClose
    >
      {/* THAY ĐỔI 2: Ngăn sự kiện nổi bọt trên nội dung modal */}
      <div
        className={styles.modalContainer}
        onClick={(e) => e.stopPropagation()} // Dừng sự kiện click tại đây
      >
        <h3 className={styles.header}>Check eSIM supported devices</h3>

        <div className={styles.searchWrapper}>
          <div className={styles.searchInputContainer}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter model name"
              className={styles.searchInput}
            />
            <Search className={styles.searchIcon} />
          </div>
        </div>

        <div className={styles.contentArea}>
          {filteredDevices.length > 0 ? (
            <div className={styles.deviceTable}>
              <div className={styles.tableHeader}>
                <div className={styles.tableCell}>Model</div>
                <div className={styles.tableCell}>Devices</div>
                <div className={styles.tableCell}>Version</div>
              </div>
              <div className={styles.tableBody}>
                {filteredDevices.map((device) => (
                  <div key={device.model} className={styles.tableRow}>
                    <div className={styles.modelCell}>{device.model}</div>
                    <div className={styles.tableCell}>{device.devices}</div>
                    <div className={styles.tableCell}>{device.version}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.notFoundContainer}>
              <ClipboardSearchIcon className={styles.notFoundIcon} />
              <p className={styles.notFoundText}>
                Your devices model is not available, it may does not support the
                eSIM
              </p>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button onClick={onContinue} className={styles.actionButton}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
