"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { ekycAPI, orderAPI, phoneNumberAPI } from "@/services/api";
import { EKYCData } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  Loader2,
  ChevronDown,
  User,
  Camera,
  AlertTriangle,
  Sparkles,
  Sun,
  Ban,
  Scan,
} from "lucide-react";
import toast from "react-hot-toast";
import styles from "./styles/EkycScreen.module.scss";

const cx = (...classNames: (string | boolean | undefined)[]) =>
  classNames.filter(Boolean).join(" ");

// ... (Các component CameraCapture, Modal không thay đổi)
const CameraCapture = ({
  onCapture,
  onCancel,
  step,
  idType,
}: {
  onCapture: (imageDataUrl: string) => void;
  onCancel: () => void;
  step: "front" | "back" | "face";
  idType: "id_card" | "passport" | null;
}) => {
  const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stream: MediaStream | null = null;
    let isCancelled = false; // Cờ để xử lý trường hợp component unmount khi đang chờ

    const setupCamera = async () => {
      const facingMode = step === "face" ? "user" : "environment";
      console.log(
        `[SETUP] Attempting to start camera with facingMode: ${facingMode}`
      );

      try {
        // Bước 1: Dọn dẹp stream cũ một cách triệt để nếu nó còn tồn tại
        if (videoRef.current && videoRef.current.srcObject) {
          console.log("[CLEANUP] Found an existing stream. Stopping it now.");
          const oldStream = videoRef.current.srcObject as MediaStream;
          oldStream.getTracks().forEach((track) => track.stop());
          videoRef.current.srcObject = null;
        }

        // Bước 2: TẠO KHOẢNG NGHỈ BẮT BUỘC
        // Đây là bước quan trọng nhất để giải quyết race condition.
        await delay(200); // Đợi 200ms

        // Bước 3: Kiểm tra xem component có bị hủy trong lúc đang đợi không
        if (isCancelled) {
          console.log("[SETUP] Cancelled during delay.");
          return;
        }

        // Bước 4: Gọi camera mới
        console.log(`[SETUP] Requesting new media stream for ${facingMode}...`);
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
        });

        if (videoRef.current && !isCancelled) {
          console.log("[SETUP] Stream obtained, assigning to video element.");
          videoRef.current.srcObject = stream;
        } else {
          console.log(
            "[SETUP] Component was cancelled or videoRef is null after getting stream."
          );
          // Nếu đã lấy được stream mà component bị hủy, ta cũng phải tắt nó đi
          stream.getTracks().forEach((track) => track.stop());
        }
      } catch (err) {
        console.error("Camera access failed:", err);
        let errorMessage = "Could not access camera.";
        if (err instanceof Error) {
          console.error("Error Name:", err.name);
          console.error("Error Message:", err.message);
          if (
            err.name === "NotAllowedError" ||
            err.name === "PermissionDeniedError"
          ) {
            // ĐÂY LÀ DẤU HIỆU QUYỀN BỊ TỪ CHỐI
            console.error(
              "!!! PERMISSION DENIED: The user or the native app wrapper denied the camera permission request."
            );
            errorMessage =
              "Camera permission denied. Please enable it in your browser or app settings.";
          } else if (
            err.name === "NotFoundError" ||
            err.name === "DevicesNotFoundError"
          ) {
            errorMessage = `The required camera (${facingMode}) was not found.`;
          } else if (
            err.name === "NotReadableError" ||
            err.name === "TrackStartError"
          ) {
            // Lỗi này là lỗi race condition chúng ta đã thảo luận
            console.error(
              "!!! CAMERA IN USE: The camera might be busy or a race condition occurred."
            );
            errorMessage =
              "The camera is currently in use by another app or tab.";
          } else if (
            err.name === "OverconstrainedError" ||
            err.name === "ConstraintNotSatisfiedError"
          ) {
            errorMessage = "The camera does not support the required settings.";
          }
        }
        toast.error(errorMessage);
        onCancel();
      }
    };

    setupCamera();

    // Hàm dọn dẹp khi component unmount
    return () => {
      console.log(`[CLEANUP] Component with step=${step} is unmounting.`);
      isCancelled = true;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [onCancel, step]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        if (step === "face") {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        onCapture(canvas.toDataURL("image/jpeg", 0.9));
      }
    }
  };

  const renderStepper = (
    isIdCard: boolean,
    currentStep: "front" | "back" | "face"
  ) => (
    <div className={styles.stepper}>
      <span
        className={cx(styles.step, currentStep !== "face" && styles.stepActive)}
      >
        <div className={styles.stepNumber}>1</div> Front side
      </span>
      <div className={styles.stepLine}></div>
      {isIdCard ? (
        <>
          <span
            className={cx(
              styles.step,
              currentStep === "back" && styles.stepActive
            )}
          >
            <div className={styles.stepNumber}>2</div> Back side
          </span>
          <div className={styles.stepLine}></div>
          <span
            className={cx(
              styles.step,
              currentStep === "face" && styles.stepActive
            )}
          >
            <div className={styles.stepNumber}>3</div> Face detect
          </span>
        </>
      ) : (
        <span
          className={cx(
            styles.step,
            currentStep === "face" && styles.stepActive
          )}
        >
          <div className={styles.stepNumber}>2</div> Face detect
        </span>
      )}
    </div>
  );

  const renderDarkStepper = (
    isIdCard: boolean,
    currentStep: "front" | "back"
  ) => (
    <div className={styles.stepper}>
      <div className={styles.stepperSteps}>
        <span className={styles.step}>
          <div
            className={cx(
              styles.stepNumber,
              currentStep === "front"
                ? styles.stepNumberActive
                : styles.stepNumberInactive
            )}
          >
            1
          </div>
          Front side
        </span>
        <div className={styles.stepLine}></div>
        {isIdCard ? (
          <>
            <span className={styles.step}>
              <div
                className={cx(
                  styles.stepNumber,
                  currentStep === "back"
                    ? styles.stepNumberActive
                    : styles.stepNumberInactive
                )}
              >
                2
              </div>
              Back side
            </span>
            <div className={styles.stepLine}></div>
            <span className={styles.stepInactive}>
              <div className={cx(styles.stepNumber, styles.stepNumberInactive)}>
                3
              </div>
              Face detect
            </span>
          </>
        ) : (
          <span className={styles.stepInactive}>
            <div className={cx(styles.stepNumber, styles.stepNumberInactive)}>
              2
            </div>
            Face detect
          </span>
        )}
      </div>
      <p className={styles.prompt}>
        Please make sure to place it correctly in the frame
      </p>
    </div>
  );

  if (step === "face") {
    return (
      <div className={styles.cameraFace}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <button onClick={onCancel} className={styles.backButton}>
              <ArrowLeft className={styles.icon} />
            </button>
            <h1 className={styles.title}>Register information</h1>
          </div>
        </div>
        {renderStepper(idType === "id_card", step)}
        <div className={styles.faceCaptureContent}>
          <div className={styles.videoContainer}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className={styles.videoFeed}
            ></video>
            <div className={styles.videoOverlay}></div>
          </div>
          <div className={styles.faceInstructions}>
            <div className={styles.instructionText}>
              <User className={styles.icon} />
              <p>Blink the eyes and look straight</p>
            </div>
            <button onClick={handleCapture} className={styles.captureButton}>
              <Camera className={styles.icon} />
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className={styles.hidden}></canvas>
      </div>
    );
  }

  return (
    <div className={styles.cameraDoc}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button onClick={onCancel} className={styles.backButton}>
            <ArrowLeft className={styles.icon} />
          </button>
          <h1 className={styles.title}>Register information</h1>
        </div>
      </div>
      {renderDarkStepper(idType === "id_card", step)}
      <div className={styles.docCaptureContent}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={styles.videoFeed}
        ></video>
        <div className={styles.frameOverlay}>
          <div className={styles.frameSVGWrapper}>
            <svg viewBox="0 0 100 63" preserveAspectRatio="xMidYMid meet">
              <path
                d="M 6 0 L 2 0 Q 0 0 0 2 L 0 6"
                fill="none"
                stroke="white"
                strokeWidth="1"
              />
              <path
                d="M 94 0 L 98 0 Q 100 0 100 2 L 100 6"
                fill="none"
                stroke="white"
                strokeWidth="1"
              />
              <path
                d="M 0 57 L 0 61 Q 0 63 2 63 L 6 63"
                fill="none"
                stroke="white"
                strokeWidth="1"
              />
              <path
                d="M 100 57 L 100 61 Q 100 63 98 63 L 94 63"
                fill="none"
                stroke="white"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </div>
      <div className={styles.docCaptureFooter}>
        <div className={styles.instructionsPanel}>
          <div className={styles.instructionsGrid}>
            <div className={styles.instructionItem}>
              <div className={styles.imagePlaceholder}></div>
              <span>Full display of 4 corners</span>
            </div>
            <div className={styles.instructionItem}>
              <div className={styles.imagePlaceholder}></div>
              <span>Photos must be clear</span>
            </div>
            <div className={styles.instructionItem}>
              <div className={styles.imagePlaceholder}></div>
              <span>Dont be dazzled by light</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleCapture}
          className={styles.captureButton}
        ></button>
      </div>
      <canvas ref={canvasRef} className={styles.hidden}></canvas>
    </div>
  );
};

const IdTypeSelectionModal = ({
  onSelect,
  onClose,
}: {
  onSelect: (type: "id_card" | "passport") => void;
  onClose: () => void;
}) => {
  const [selectedType, setSelectedType] = useState<
    "id_card" | "passport" | null
  >(null);
  const handleSelect = (type: "id_card" | "passport") => {
    setSelectedType(type);
    onSelect(type);
    onClose();
  };
  return (
    <div
      className={cx(styles.modalOverlay, styles.modalBottom)}
      onClick={onClose}
    >
      <div className={styles.modalSlideUp} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>Select ID type:</h3>
        <div className={styles.options}>
          <div
            className={styles.option}
            onClick={() => handleSelect("id_card")}
          >
            <label htmlFor="id_card" className={styles.label}>
              Cambodian ID Card
            </label>
            <input
              type="radio"
              id="id_card"
              name="idType"
              checked={selectedType === "id_card"}
              readOnly
              className={styles.radio}
            />
          </div>
          <div
            className={styles.option}
            onClick={() => handleSelect("passport")}
          >
            <label htmlFor="passport" className={styles.label}>
              Passport
            </label>
            <input
              type="radio"
              id="passport"
              name="idType"
              checked={selectedType === "passport"}
              readOnly
              className={styles.radio}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const FailureModal = ({
  onClose,
  message,
  buttonText,
}: {
  onClose: () => void;
  message: string;
  buttonText: string;
}) => (
  <div className={styles.modalOverlay}>
    <div className={styles.failureModal}>
      <AlertTriangle className={styles.icon} />
      <h3 className={styles.title}>Failed</h3>
      <p className={styles.message}>{message}</p>
      <button onClick={onClose} className={styles.button}>
        {buttonText}
      </button>
    </div>
  </div>
);

const FaceScanInstructionsModal = ({
  onGetStarted,
}: {
  onGetStarted: () => void;
}) => (
  <div
    className={cx(styles.modalOverlay, styles.modalBottom)}
    onClick={onGetStarted}
  >
    <div
      className={styles.faceInstructionsModal}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={styles.graphicContainer}>
        <User className={styles.userIcon} />
        <Scan className={styles.scanIcon} />
        <div className={styles.checkIconWrapper}>
          <CheckCircle className={styles.checkIcon} />
        </div>
      </div>
      <h3 className={styles.title}>Get Ready to Scan Face</h3>
      <p className={styles.subtitle}>
        Make your account experience more secure by just looking at your camera
      </p>
      <ul className={styles.instructionsList}>
        <li className={styles.instructionItem}>
          <Sparkles className={styles.icon} />
          <span>Ensure camera lens is clean</span>
        </li>
        <li className={styles.instructionItem}>
          <Sun className={styles.icon} />
          <span>Choose well-lit space with clear background</span>
        </li>
        <li className={styles.instructionItem}>
          <Ban className={styles.icon} />
          <span>No hat, No sunglasses & No mask</span>
        </li>
        <li className={styles.instructionItem}>
          <User className={styles.icon} />
          <span>
            Your selfie will be used as your Metfone mDealer application profile
            photo.
          </span>
        </li>
      </ul>
      <button onClick={onGetStarted} className={styles.button}>
        Get Started
      </button>
    </div>
  </div>
);

export default function EkycScreen() {
  // THAY ĐỔI 1: Lấy state và actions mới từ store
  const {
    setCurrentScreen,
    setEkycData,
    setLoading,
    selectedPhoneNumber,
    selectedPackage,
    addOrder,
    setCurrentOrder,
    setPaymentSource,
    currentOrder,
    ekycStep,
    setEkycStep,
    ekycProgress,
    updateEkycProgress,
    resetEkycProgress,
  } = useAppStore();

  // THAY ĐỔI 2: Xóa hết các useState cục bộ cho dữ liệu eKYC
  // const [idType, setIdType] = useState<"id_card" | "passport" | null>(null);
  // const [frontImage, setFrontImage] = useState<string>("");
  // const [backImage, setBackImage] = useState<string>("");
  // const [portraitImage, setPortraitImage] = useState<string>("");
  // const [verificationResult, setVerificationResult] = useState<{...} | null>(null);
  // const [detectedData, setDetectedData] = useState<...>(null);

  // Giữ lại các state chỉ liên quan đến UI của màn hình này
  const [showIdTypeModal, setShowIdTypeModal] = useState(false);
  const [showFaceInstructionsModal, setShowFaceInstructionsModal] =
    useState(false);
  const [showSubLimitFailureModal, setShowSubLimitFailureModal] =
    useState(false);
  type ViewState = "reviewing" | "processing" | "error";
  const [viewState, setViewState] = useState<ViewState>("reviewing");
  const [detectionError, setDetectionError] = useState<string | null>(null);

  const handleIdTypeSelect = (type: "id_card" | "passport") => {
    // THAY ĐỔI 3: Sử dụng action của store
    updateEkycProgress({ idType: type });
    setShowIdTypeModal(false);
    setEkycStep("front_capture");
  };

  const handleCapture = (imageDataUrl: string) => {
    switch (ekycStep) {
      case "front_capture":
        updateEkycProgress({ frontImage: imageDataUrl });
        setEkycStep("front_review");
        break;
      case "back_capture":
        updateEkycProgress({ backImage: imageDataUrl });
        setEkycStep("back_review");
        break;
      case "face_capture":
        updateEkycProgress({ portraitImage: imageDataUrl });
        setEkycStep("face_review");
        break;
    }
  };

  const handleDocumentDetection = async (
    image: string,
    side: "front" | "back"
  ) => {
    if (!ekycProgress.idType) return;
    setViewState("processing");
    try {
      const result = await ekycAPI.detectDocument(image, ekycProgress.idType);
      setViewState("reviewing");
      if (result.success && result.data) {
        const idCheck = await ekycAPI.checkIdNumber(result.data.idNumber);
        if (!idCheck.isValid) {
          setShowSubLimitFailureModal(true);
          return;
        }
        if (side === "front") {
          updateEkycProgress({ detectedData: result.data });
        }
        if (side === "front") {
          if (ekycProgress.idType === "id_card") {
            setEkycStep("back_capture");
          } else {
            setEkycStep("face_capture");
            setShowFaceInstructionsModal(true);
          }
        } else {
          setEkycStep("face_capture");
          setShowFaceInstructionsModal(true);
        }
      } else {
        setDetectionError(result.error || "Could not read the document.");
        setViewState("error");
      }
    } catch (error) {
      setDetectionError("An unexpected error occurred.");
      setViewState("error");
      setViewState("reviewing");
    }
  };

  const handleFaceVerification = async () => {
    if (!ekycProgress.frontImage || !ekycProgress.portraitImage) return;
    setViewState("processing");
    try {
      const result = await ekycAPI.verifyFace(
        ekycProgress.frontImage,
        ekycProgress.portraitImage
      );
      updateEkycProgress({ verificationResult: result });
      setEkycStep("info_review");
    } catch (error) {
      toast.error("Failed to verify face.");
      updateEkycProgress({
        verificationResult: { success: false, match: false },
      });
      setEkycStep("info_review");
      setViewState("reviewing");
    }
  };

  const handleCreateOrderAndProceed = async (finalEkycData: EKYCData) => {
    if (!selectedPhoneNumber || !finalEkycData) {
      toast.error("Missing required information to create an order.");
      setCurrentScreen("buy_esim");
      return;
    }
    setLoading(true);
    try {
      await phoneNumberAPI.block(selectedPhoneNumber.id);
      const newOrder = await orderAPI.create({
        phoneNumberId: selectedPhoneNumber.id,
        packageId: selectedPackage?.id,
        ekycData: finalEkycData,
      });
      addOrder(newOrder);
      setCurrentOrder(newOrder);
      toast.success("Order created successfully");
      setCurrentScreen("payment");
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Could not create order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleContinueToPayment = () => {
    if (currentOrder) {
      setCurrentScreen("payment");
      return;
    }

    if (
      !ekycProgress.detectedData ||
      !ekycProgress.idType ||
      !ekycProgress.frontImage ||
      !ekycProgress.portraitImage
    )
      return;

    const finalEkycData: EKYCData = {
      ...ekycProgress.detectedData,
      idType: ekycProgress.idType,
      frontImage: ekycProgress.frontImage,
      backImage:
        ekycProgress.idType === "id_card" ? ekycProgress.backImage : undefined,
      portraitImage: ekycProgress.portraitImage,
      verificationResult: ekycProgress.verificationResult,
      detectedData: ekycProgress.detectedData,
    };
    setEkycData(finalEkycData);
    setPaymentSource("ekyc");
    handleCreateOrderAndProceed(finalEkycData);
  };

  const handleFullRetry = () => {
    resetEkycProgress(); // THAY ĐỔI 4: Dùng action reset của store
    setDetectionError(null);
    setViewState("reviewing");
    setEkycStep("id_type");
    setShowSubLimitFailureModal(false);
  };

  const handleBackNavigation = () => {
    setViewState("reviewing");
    setDetectionError(null);
    setShowFaceInstructionsModal(false);
    switch (ekycStep) {
      case "id_type":
        setCurrentScreen("buy_esim");
        resetEkycProgress(); // Dọn dẹp khi thoát hẳn
        break;
      case "front_capture":
        setEkycStep("id_type");
        break;
      case "front_review":
        updateEkycProgress({ frontImage: "" });
        setEkycStep("front_capture");
        break;
      case "back_capture":
        setEkycStep("front_review");
        break;
      case "back_review":
        updateEkycProgress({ backImage: "" });
        setEkycStep("back_capture");
        break;
      case "face_capture":
        setEkycStep(
          ekycProgress.idType === "id_card" ? "back_review" : "front_review"
        );
        break;
      case "face_review":
        updateEkycProgress({ portraitImage: "" });
        setEkycStep("face_capture");
        setShowFaceInstructionsModal(false);
        break;
      case "info_review":
        setEkycStep("face_review");
        break;
    }
  };

  const handleFailureRetry = () => {
    setViewState("reviewing");
    setDetectionError(null);
    switch (ekycStep) {
      case "front_review":
        updateEkycProgress({ frontImage: "" });
        setEkycStep("front_capture");
        break;
      case "back_review":
        updateEkycProgress({ backImage: "" });
        setEkycStep("back_capture");
        break;
      default:
        handleFullRetry();
        break;
    }
  };

  const ImageReview = ({
    image,
    onContinue,
    onRetake,
    shape = "rectangle",
  }: {
    image: string;
    onContinue: () => void;
    onRetake: () => void;
    shape?: "rectangle" | "circle";
  }) => (
    <div className={styles.imageReviewContainer}>
      <div
        className={cx(styles.imageWrapper, shape === "circle" && styles.circle)}
      >
        <img
          src={image}
          alt="Captured"
          className={cx(styles.image, shape === "circle" && styles.circle)}
        />
        {/* Thêm khung viền SVG cho ảnh chữ nhật */}
        {shape === "rectangle" && (
          <div className={styles.reviewFrameOverlay}>
            <svg viewBox="0 0 100 63" preserveAspectRatio="xMidYMid meet">
              <path
                d="M 6 0 L 2 0 Q 0 0 0 2 L 0 6"
                fill="none"
                stroke="#6b7280"
                strokeWidth="1"
              />
              <path
                d="M 94 0 L 98 0 Q 100 0 100 2 L 100 6"
                fill="none"
                stroke="#6b7280"
                strokeWidth="1"
              />
              <path
                d="M 0 57 L 0 61 Q 0 63 2 63 L 6 63"
                fill="none"
                stroke="#6b7280"
                strokeWidth="1"
              />
              <path
                d="M 100 57 L 100 61 Q 100 63 98 63 L 94 63"
                fill="none"
                stroke="#6b7280"
                strokeWidth="1"
              />
            </svg>
          </div>
        )}
      </div>

      {viewState === "processing" ? (
        <div className={styles.processingContainer}>
          <Loader2 className={styles.loaderIcon} />
          <p>Processing...</p>
        </div>
      ) : (
        <div className={styles.reviewActions}>
          <div className={styles.action}>
            <button
              onClick={onContinue}
              className={cx(styles.button, styles.continueButton)}
            >
              <ArrowRight className={styles.icon} />
            </button>
            <span className={styles.label}>Continue</span>
          </div>
          <div className={styles.action}>
            <button
              onClick={onRetake}
              className={cx(styles.button, styles.retakeButton)}
            >
              <Camera className={styles.icon} />
            </button>
            <span className={styles.label}>Re-take</span>
          </div>
        </div>
      )}
    </div>
  );
  const renderStepContent = () => {
    // THAY ĐỔI 5: Đọc dữ liệu từ ekycProgress
    const {
      idType,
      frontImage,
      backImage,
      portraitImage,
      detectedData,
      verificationResult,
    } = ekycProgress;

    switch (ekycStep) {
      case "id_type":
        return (
          <div style={{ padding: "10px" }}>
            <button
              onClick={() => setShowIdTypeModal(true)}
              className={styles.idTypeSelectionButton}
            >
              <span>
                {idType
                  ? idType === "id_card"
                    ? "Cambodian ID Card"
                    : "Passport"
                  : "Please select ID type"}
              </span>
              <ChevronDown className={styles.icon} />
            </button>
          </div>
        );
      case "front_review":
        return (
          <ImageReview
            image={frontImage}
            onContinue={() => handleDocumentDetection(frontImage, "front")}
            onRetake={() => setEkycStep("front_capture")}
          />
        );
      case "back_review":
        return (
          <ImageReview
            image={backImage}
            onContinue={() => handleDocumentDetection(backImage, "back")}
            onRetake={() => setEkycStep("back_capture")}
          />
        );
      case "face_review":
        return (
          <ImageReview
            image={portraitImage}
            onContinue={handleFaceVerification}
            onRetake={() => {
              setEkycStep("face_capture");
              setShowFaceInstructionsModal(false);
            }}
            shape="circle"
          />
        );
      case "info_review":
        if (!detectedData) return null;
        const info = [
          { label: "ID number:", value: detectedData.idNumber },
          { label: "Full name:", value: detectedData.fullName },
          { label: "Gender:", value: "Male" },
          { label: "DOB:", value: detectedData.dateOfBirth },
          { label: "Province:", value: "Kandal" },
          { label: "Nationality:", value: "Cambodia" },
        ];
        const isMatch = verificationResult?.match === true;
        return (
          <div className={styles.infoReviewContainer}>
            <h2 className={styles.title}>
              {idType === "id_card"
                ? "ID Card information"
                : "Passport information"}
            </h2>
            <div className={styles.infoList}>
              {info.map((item) => (
                <div key={item.label} className={styles.infoItem}>
                  <span className={styles.label}>
                    {item.label} <span style={{ color: "#dc2626" }}>*</span>
                  </span>
                  <span className={styles.value}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className={styles.imageComparison}>
              <div className={styles.imageColumn}>
                <div className={styles.imageContainer}>
                  <img
                    src={frontImage}
                    alt="ID Document"
                    className={styles.idImage}
                  />
                </div>
                <div className={styles.status}>
                  <CheckCircle className={cx(styles.iconSuccess)} />
                  <p className={styles.label}>
                    {idType === "id_card"
                      ? "ID Card picture"
                      : "Passport picture"}
                  </p>
                </div>
              </div>
              <div className={styles.imageColumn}>
                <div
                  className={cx(
                    styles.imageContainer,
                    styles.portraitContainer
                  )}
                >
                  <img
                    src={portraitImage}
                    alt="Portrait"
                    className={cx(
                      styles.portraitImage,
                      isMatch ? styles.match : styles.noMatch
                    )}
                  />
                </div>
                <div className={styles.status}>
                  {isMatch ? (
                    <CheckCircle className={cx(styles.iconSuccess)} />
                  ) : (
                    <XCircle className={cx(styles.iconFailure)} />
                  )}
                  <p className={styles.label}>Portrait</p>
                </div>
              </div>
            </div>
            <div className={styles.actions}>
              {isMatch ? (
                <button
                  onClick={handleContinueToPayment}
                  className={cx(styles.button, styles.continueButton)}
                >
                  CONTINUE
                </button>
              ) : (
                <button
                  onClick={handleFullRetry}
                  className={cx(styles.button, styles.retryButton)}
                >
                  TRY AGAIN
                </button>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const showCamera = ekycStep.endsWith("_capture");
  const cameraStep = ekycStep.startsWith("front")
    ? "front"
    : ekycStep.startsWith("back")
    ? "back"
    : "face";

  if (showCamera) {
    return (
      <>
        <CameraCapture
          key={ekycStep}
          onCapture={handleCapture}
          onCancel={handleBackNavigation}
          step={cameraStep as "front" | "back" | "face"}
          idType={ekycProgress.idType} // Đọc từ store
        />
        {showFaceInstructionsModal && ekycStep === "face_capture" && (
          <FaceScanInstructionsModal
            onGetStarted={() => setShowFaceInstructionsModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className={styles.screenContainer}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button onClick={handleBackNavigation} className={styles.backButton}>
            <ArrowLeft className={styles.icon} />
          </button>
          <h1 className={styles.title}>Register information</h1>
        </div>
      </div>
      <div className={styles.contentArea}>{renderStepContent()}</div>

      {showIdTypeModal && (
        <IdTypeSelectionModal
          onSelect={handleIdTypeSelect}
          onClose={() => setShowIdTypeModal(false)}
        />
      )}
      {showSubLimitFailureModal && (
        <FailureModal
          onClose={handleFullRetry}
          message="Failure! Your ID card/Passport has been registered with 5 phone numbers already. Please visit the nearest Metfone store to get support."
          buttonText="OK"
        />
      )}
      {viewState === "error" && detectionError && (
        <FailureModal
          onClose={handleFailureRetry}
          message={detectionError}
          buttonText="Try Again"
        />
      )}
    </div>
  );
}
