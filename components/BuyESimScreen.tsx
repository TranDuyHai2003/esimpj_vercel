"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { phoneNumberAPI, packageAPI, limitAPI } from "@/services/api";
import { PhoneNumber, Package } from "@/types";
import { formatPhoneNumber } from "@/lib/utils";
import {
  ArrowLeft,
  Info,
  Cpu,
  CheckCircle,
  Loader2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import DeviceCheckModal from "./DeviceCheckModal";
import styles from "./styles/BuyESimScreen.module.scss";
import ClipboardSearchIcon from "./public/icons/ClipboardSearchIcon";

const cx = (...classNames: (string | boolean | undefined)[]) =>
  classNames.filter(Boolean).join(" ");

const BuyEsimTabContent = () => {
  const {
    setCurrentScreen,
    setEkycStep,
    setEkycData,
    phoneNumbers,
    packages,
    selectedPhoneNumber,
    selectedPackage,
    selectPhoneNumber,
    selectPackage,
    getTotalAmount,
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState(1);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [searchResults, setSearchResults] = useState<PhoneNumber[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAllNumbers, setShowAllNumbers] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const packagesScrollRef = useRef<HTMLDivElement>(null);
  const [searchTermError, setSearchTermError] = useState<string | null>(null);

  const handleSearchTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value); // Update state to show user's input

    // Regular expression to check if the value contains only numbers
    if (!/^[0-9]*$/.test(value)) {
      setSearchTermError("Number only required");
    } else {
      setSearchTermError(null); // Clear error if input is valid
    }
  };

  const handleSearch = async () => {
    setIsSearching(true);

    try {
      const results = await phoneNumberAPI.search({
        searchTerm: searchTerm.trim(),
        minPrice,
        maxPrice,
      });

      setSearchResults(results.slice(0, 30));

      if (results.length === 0) {
        toast.error("Could not find a phone number similar to your search.");
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to search phone numbers");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
      setHasSearched(true); // <<< THÊM DÒNG NÀY VÀO ĐÂY
    }
  };

  const handleNext = async () => {
    if (!selectedPhoneNumber) {
      toast.error("Please select a phone number");
      return;
    }
    try {
      const [dailyLimit, pendingLimit] = await Promise.all([
        limitAPI.checkDailyLimit(),
        limitAPI.checkPendingLimit(),
      ]);

      if (!dailyLimit.canPurchase) {
        toast.error(
          "You have purchased exceeded limit of 5 SIMs. Please visit the nearest Metfone showroom for support."
        );
        return;
      }

      if (!pendingLimit.canCreateOrder) {
        toast.error(
          "You have reached the limit of 5 pending orders waiting for payment at the same time. Please complete an existing order before placing a new one."
        );
        return;
      }
      setEkycData(null);
      setEkycStep("id_type");
      setCurrentScreen("ekyc");
    } catch (error) {
      console.error("Limit check error:", error);
      toast.error("Failed to verify purchase limits");
    }
  };

  const handlePackageScroll = (direction: "left" | "right") => {
    if (!packagesScrollRef.current) return;

    const container = packagesScrollRef.current;
    const containerWidth = container.offsetWidth;
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth;

    // Calculate card width including gap
    const firstCard = container.children[0] as HTMLElement;
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = parseFloat(getComputedStyle(container).gap) || 12; // 0.75rem = 12px
    const itemWidth = cardWidth + gap;

    if (direction === "left") {
      // Scroll left by one item
      const newScrollLeft = Math.max(0, scrollLeft - itemWidth);
      container.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    } else {
      // Scroll right by one item
      const maxScrollLeft = scrollWidth - containerWidth;
      const newScrollLeft = Math.min(maxScrollLeft, scrollLeft + itemWidth);
      container.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  const handleSelectPhoneNumber = (number: PhoneNumber) => {
    if (selectedPhoneNumber?.id === number.id) {
      selectPhoneNumber(null);
    } else {
      selectPhoneNumber(number);
    }
  };

  const handleSelectPackage = (pkg: Package) => {
    if (selectedPackage?.id === pkg.id) {
      selectPackage(null);
    } else {
      selectPackage(pkg);
    }
  };

  const displayedNumbers = hasSearched ? searchResults : phoneNumbers;
  const showEmptyState = hasSearched && searchResults.length === 0;

  return (
    <div style={{ padding: "0px 15px", maxWidth: "100%", overflowX: "hidden" }}>
      <div className={styles.buyEsimContent}>
        <div className={cx(styles.card, styles.searchSection)}>
          <p className={styles.prompt}>
            Enter the phone number you want to search
          </p>
          <div className={styles.searchInputsContainer}>
            <div className={styles.searchInputWrapper}>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchTermChange} // Use the new handler
                placeholder="Enter number"
                className={styles.searchInput}
              />
              <Cpu className="w-8 h-8 text-yellow-500" />
            </div>
            {searchTermError && (
              <p className={styles.inputError}>{searchTermError}</p>
            )}
            <div style={{ marginTop: "0.5rem" }}>
              <div className={styles.priceRangeLabel}>
                Choose a price range:
                <p className={styles.priceValue}>${minPrice}</p> to{" "}
                <p className={styles.priceValue}>${maxPrice}</p>
              </div>
              <div className={styles.sliderContainer}>
                <div className={styles.sliderTrack}>
                  <div
                    className={styles.sliderRange}
                    style={{
                      left: `${(minPrice / 1000) * 100}%`,
                      right: `${100 - (maxPrice / 1000) * 100}%`,
                    }}
                  ></div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="1000"
                  value={minPrice}
                  onChange={(e) =>
                    setMinPrice(Math.min(Number(e.target.value), maxPrice - 1))
                  }
                  className={styles.priceSlider}
                />
                <input
                  type="range"
                  min="1"
                  max="1000"
                  value={maxPrice}
                  onChange={(e) =>
                    setMaxPrice(Math.max(Number(e.target.value), minPrice + 1))
                  }
                  className={styles.priceSlider}
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className={styles.actionButton}
            style={{ margin: "10px 0px" }}
          >
            {isSearching ? <Loader2 className={styles.loaderIcon} /> : "Search"}
          </button>
          <button
            onClick={() => setCurrentScreen("orders")}
            className={styles.actionButton}
          >
            My ordered
          </button>
        </div>

        <div className={styles.numberListSection}>
          <div
            className={styles.header}
            style={{ backgroundColor: "transparent", padding: "10px 0px" }}
          >
            <h3 className={styles.title}>
              {searchResults.length > 0
                ? "Similar available phone number"
                : "Recommend for you"}
            </h3>
            <span className={styles.count}>
              Total: {displayedNumbers.length}
            </span>
          </div>
          {showEmptyState ? (
            <div className={styles.emptyStateContainer}>
              <ClipboardSearchIcon className={styles.emptyStateIcon} />
              <p className={styles.emptyStateText}>
                Could not found phone number is similar to your searching phone
                number
              </p>
            </div>
          ) : (
            <>
              <div className={styles.numberGrid}>
                {(showAllNumbers
                  ? displayedNumbers
                  : displayedNumbers.slice(0, 6)
                ).map((number) => (
                  <div
                    key={number.id}
                    onClick={() => handleSelectPhoneNumber(number)}
                    className={cx(
                      styles.numberCard,
                      selectedPhoneNumber?.id === number.id && styles.selected
                    )}
                  >
                    <div className={styles.cardHeader}>
                      <p className={styles.label}>Phone number</p>
                      <p className={styles.price}>${number.price}</p>
                    </div>
                    <p className={styles.phoneNumber}>
                      {formatPhoneNumber(number.number)}
                    </p>
                    {selectedPhoneNumber?.id === number.id && (
                      <CheckCircle className={styles.selectedIcon} />
                    )}
                  </div>
                ))}
              </div>
              {displayedNumbers.length > 6 && (
                <button
                  onClick={() => setShowAllNumbers(!showAllNumbers)}
                  className={styles.viewAllButton}
                >
                  {showAllNumbers ? "View Less" : "View all"}
                  <ChevronDown
                    className={cx(
                      styles.chevronIcon,
                      showAllNumbers && styles.rotated
                    )}
                  />
                </button>
              )}
            </>
          )}
        </div>

        <div className={styles.packagesSection}>
          <h3 className={styles.title}>Packages</h3>
          <div className={styles.carousel}>
            <button
              onClick={() => handlePackageScroll("left")}
              className={cx(styles.scrollButton, styles.left)}
            >
              <ChevronLeft className={styles.icon} />
            </button>
            <div className={styles.scrollContainer} ref={packagesScrollRef}>
              {packages.map((pkg, index) => (
                <div
                  key={pkg.id}
                  onClick={() => handleSelectPackage(pkg)}
                  className={cx(
                    styles.packageCard,
                    selectedPackage?.id === pkg.id && styles.selected,
                    index === packages.length - 1 && styles.lastCard
                  )}
                >
                  <div className={styles.content}>
                    <div className={styles.pkgBrand}>DataOsja</div>
                    <div className={styles.pkgName}>
                      {pkg.name.replace("Data Osja ", "")}
                    </div>
                    <div className={styles.pkgPriceData}>
                      ${pkg.price} = {pkg.data}
                    </div>
                  </div>
                  {selectedPackage?.id === pkg.id && (
                    <CheckCircle className={styles.selectedIcon} />
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={() => handlePackageScroll("right")}
              className={cx(styles.scrollButton, styles.right)}
            >
              <ChevronRight className={styles.icon} />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.footerBar}>
        <div className={styles.content}>
          <div>
            <span className={styles.totalLabel}>Total prices:</span>
            <span className={styles.totalValue}>
              $
              {getTotalAmount()
                .toLocaleString("en-US", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })
                .replace(".", ",")}
            </span>
          </div>
          <button
            onClick={handleNext}
            disabled={!selectedPhoneNumber}
            className={styles.nextButton}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

const MobileServicesTabContent = () => {
  const { packages } = useAppStore();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const packageDetails: { [key: string]: any } = {
    "Data Osja Weekly 1": {
      iconBg: styles.bg_red_500,
      label: "Weekly 1",
      size: "1.5GB",
      details: "8GB - 60 Mins - 60 SMS",
    },
    "Data Osja Weekly 1.5": {
      iconBg: styles.bg_green_500,
      label: "Weekly 1.5",
      size: "15GB",
      details: "15GB - 100 Mins - 100 SMS",
    },
    "Data Osja Monthly 4": {
      iconBg: styles.bg_yellow_500,
      label: "Monthly 4",
      size: "25GB",
      details: "25GB - 5000 Mins - 5000 SMS",
    },
    "Data Osja Monthly 6": {
      iconBg: styles.bg_purple_500,
      label: "Monthly 6",
      size: "50GB",
      details: "50GB - 5000 Mins - 5000 SMS",
    },
    "Data Osja Monthly 10": {
      iconBg: styles.bg_blue_500,
      label: "Monthly 10",
      size: "100GB",
      details: "100GB - 5 Mins - 200 Mins - 200 SMS",
    },
  };

  return (
    <div className={styles.mobileServicesContainer}>
      {packages.map((pkg) => {
        const details = packageDetails[pkg.name] || {
          iconBg: styles.bg_gray_500,
          label: "Package",
          size: pkg.data,
          details: pkg.description,
        };
        return (
          <div key={pkg.id} className={styles.serviceCard}>
            <div className={cx(styles.iconContainer, details.iconBg)}>
              <span className={styles.iconPrice}>${pkg.price}</span>
              <span className={styles.iconLabel}>{details.label}</span>
              <span className={styles.iconSize}>{details.size}</span>
            </div>
            <div className={styles.info}>
              <h4 className={styles.name}>{pkg.name}</h4>
              <p className={styles.details}>{details.details}</p>
              <p className={styles.priceValidity}>
                ${pkg.price.toFixed(2)} / {pkg.validity}
              </p>
            </div>
          </div>
        );
      })}
      <div className={styles.footerBar}>
        <button disabled className={styles.nextButtonDisabled}>
          Next
        </button>
      </div>
    </div>
  );
};

export default function BuyESimScreen() {
  const {
    setCurrentScreen,
    isFirstTimeAccess,
    setFirstTimeAccess,
    deviceCheck,
    setPhoneNumbers,
    setPackages,
    setLoading,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState("buy_esim");
  const [showDeviceCheck, setShowDeviceCheck] = useState(false);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [numbers, packagesData] = await Promise.all([
        phoneNumberAPI.getRecommended(),
        packageAPI.getAvailable(),
      ]);
      setPhoneNumbers(numbers);
      setPackages(packagesData);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Failed to load initial data");
    } finally {
      setLoading(false);
    }
  }, [setLoading, setPhoneNumbers, setPackages]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (isFirstTimeAccess && !deviceCheck) {
      setShowDeviceCheck(true);
      setFirstTimeAccess(false);
    }
  }, [isFirstTimeAccess, deviceCheck, setFirstTimeAccess]);

  const handleDeviceCheckContinue = () => setShowDeviceCheck(false);
  const handleDeviceCheckClose = () => setShowDeviceCheck(false);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={() => setCurrentScreen("home")}
            className={styles.iconButton}
          >
            <ArrowLeft className={styles.icon} />
          </button>
          <h1 className={styles.headerTitle}>Metfone Services</h1>
          <button className={styles.iconButton}>
            <Info className={styles.icon} />
          </button>
        </div>
      </div>

      <div className={styles.contentWrapper}>
        <span className={styles.welcomeText}>Welcome, Mean Mai</span>
        <div className={styles.tabsContainer}>
          <button
            onClick={() => setActiveTab("mobile_services")}
            className={cx(
              styles.tabButton,
              activeTab === "mobile_services"
                ? styles.activeTab
                : styles.inactiveTab
            )}
          >
            Mobile Services
          </button>
          <button
            onClick={() => setActiveTab("buy_esim")}
            className={cx(
              styles.tabButton,
              activeTab === "buy_esim" ? styles.activeTab : styles.inactiveTab
            )}
          >
            Buy Metfone eSIM
          </button>
        </div>
        {activeTab === "buy_esim" && (
          <div
            onClick={() => setShowDeviceCheck(true)}
            className={styles.deviceCheckLink}
          >
            <span>eSIM supported devices</span>
            <button className={styles.questionMark}>?</button>
          </div>
        )}
      </div>

      {activeTab === "buy_esim" ? (
        <BuyEsimTabContent />
      ) : (
        <MobileServicesTabContent />
      )}

      <DeviceCheckModal
        isOpen={showDeviceCheck}
        onClose={handleDeviceCheckClose}
        onContinue={handleDeviceCheckContinue}
      />
    </div>
  );
}
