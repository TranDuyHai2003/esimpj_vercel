"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { ekycAPI } from "@/services/api";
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
} from "lucide-react";
import toast from "react-hot-toast";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        const facingMode = step === "face" ? "user" : "environment";
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        toast.error("Could not access camera.");
        onCancel();
      }
    };
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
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
  if (step === "face") {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col">
        <div className="bg-red-600 px-4 py-3 text-white">
          <div className="flex items-center">
            <button onClick={onCancel} className="hover:opacity-80">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-semibold text-center flex-1">
              Register information
            </h1>
          </div>
        </div>
        {idType === "id_card" ? (
          <div className="bg-white text-gray-800 p-4 text-center text-sm">
            <div className="flex items-center justify-center gap-2">
              <span className="flex items-center gap-1 text-red-400">
                <div className="w-5 h-5 border-2 border-red-300 rounded-full flex items-center justify-center text-xs text-red-400">
                  1
                </div>
                Front side
              </span>
              <div className="w-8 h-px bg-red-300"></div>
              <span className="flex items-center gap-1 text-red-400">
                <div className="w-5 h-5 border-2 border-red-300 rounded-full flex items-center justify-center text-xs text-red-400">
                  2
                </div>
                Back side
              </span>
              <div className="w-8 h-px bg-red-300"></div>
              <span className="flex items-center gap-1 font-semibold text-red-600">
                <div className="w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-xs">
                  3
                </div>
                Face detect
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white text-gray-800 p-4 text-center text-sm">
            <div className="flex items-center justify-center gap-2">
              <span className="flex items-center gap-1 text-red-400">
                <div className="w-5 h-5 border-2 border-red-300 rounded-full flex items-center justify-center text-xs text-red-400">
                  1
                </div>
                Front side
              </span>
              <div className="w-8 h-px bg-red-300"></div>
              <span className="flex items-center gap-1 font-semibold text-red-600">
                <div className="w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-xs">
                  2
                </div>
                Face detect
              </span>
            </div>
          </div>
        )}
        <div className="relative flex-1 flex flex-col items-center justify-center p-8 space-y-6">
          <div className="relative w-64 h-64">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className={`w-full h-full object-cover rounded-full scale-x-[-1]`}
            ></video>
            <div className="absolute inset-0 rounded-full border-4 border-dashed border-gray-300"></div>
          </div>
          <div className="flex flex-col items-center text-center space-y-4">
            <User className="w-10 h-10 text-gray-500" />
            <p className="text-gray-600">Blink the eyes and look straight</p>
            <button onClick={handleCapture}>
              <Camera className="w-12 h-12 text-red-500" />
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#55585a] z-50 flex flex-col">
      <div className="bg-red-600 px-4 py-3 text-white">
        <div className="flex items-center">
          <button onClick={onCancel} className="hover:opacity-80">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-center flex-1">
            Register information
          </h1>
        </div>
      </div>
      <div className="bg-[#55585a] text-white p-4 text-center text-sm">
        {idType === "id_card" ? (
          <div className="flex items-center justify-center gap-2">
            <span className="flex items-center gap-1">
              <div
                className={`${
                  step === "back"
                    ? "bg-gray-600 text-white"
                    : "bg-white text-gray-800 font-semibold"
                }  w-5 h-5  rounded-full flex items-center justify-center text-xs`}
              >
                1
              </div>
              Front side
            </span>
            <div className="w-8 h-px bg-gray-400"></div>
            <span className="flex items-center gap-1 ">
              <div
                className={`${
                  step === "back"
                    ? "bg-white text-gray-800 font-semibold"
                    : "bg-gray-600 text-white"
                }  w-5 h-5 rounded-full flex items-center justify-center text-xs`}
              >
                2
              </div>
              Back side
            </span>
            <div className="w-8 h-px bg-gray-400"></div>
            <span className="flex items-center gap-1 text-gray-300">
              <div className="w-5 h-5 bg-gray-600 text-white rounded-full flex items-center justify-center text-xs">
                2
              </div>
              Face detect
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <span className="flex items-center gap-1 font-semibold">
              <div className="w-5 h-5 bg-white text-gray-800 rounded-full flex items-center justify-center text-xs">
                1
              </div>
              Front side
            </span>
            <div className="w-8 h-px bg-gray-400"></div>
            <span className="flex items-center gap-1 text-gray-300">
              <div className="w-5 h-5 bg-gray-600 text-white rounded-full flex items-center justify-center text-xs">
                2
              </div>
              Face detect
            </span>
          </div>
        )}
        <p className="mt-2 text-gray-200">
          Please make sure to place it correctly in the frame
        </p>
      </div>
      <div className="relative flex-1 flex items-center justify-center overflow-hidden p-6">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover rounded-xl"
        ></video>
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="w-full h-full relative">
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 100 60"
              preserveAspectRatio="none"
            >
              <path
                d="M 10 0 L 2 0 Q 0 0 0 2 L 0 10"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
              />
              <path
                d="M 90 0 L 98 0 Q 100 0 100 2 L 100 10"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
              />
              <path
                d="M 0 50 L 0 58 Q 0 60 2 60 L 10 60"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
              />
              <path
                d="M 100 50 L 100 58 Q 100 60 98 60 L 90 60"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>
      <div className="bg-[#55585a] p-4 flex flex-col items-center">
        <div className="bg-white bg-opacity-25 rounded-lg p-3 mb-6 w-full max-w-md">
          <div className="flex justify-around text-center text-xs text-white">
            <div className="flex flex-col items-center gap-1.5 w-1/3">
              <div className="w-14 h-10 bg-white rounded-md relative flex items-center justify-center shadow-md">
                <XCircle className="absolute -top-1.5 -right-1.5 w-5 h-5 text-red-500 bg-white rounded-full" />
              </div>
              <span>Full display of 4 corners</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 w-1/3">
              <div className="w-14 h-10 bg-white rounded-md relative flex items-center justify-center shadow-md">
                <XCircle className="absolute -top-1.5 -right-1.5 w-5 h-5 text-red-500 bg-white rounded-full" />
              </div>
              <span>Photos must be clear</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 w-1/3">
              <div className="w-14 h-10 bg-white rounded-md relative flex items-center justify-center shadow-md">
                <XCircle className="absolute -top-1.5 -right-1.5 w-5 h-5 text-red-500 bg-white rounded-full" />
              </div>
              <span>Dont be dazzled by light</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleCapture}
          className="w-16 h-16 bg-gray-200 rounded-full border-4 border-gray-400 hover:border-white transition-all"
        ></button>
      </div>
      <canvas ref={canvasRef} className="hidden"></canvas>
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
      className="fixed inset-0 bg-black/75 bg-opacity-60 z-50 flex items-end"
      onClick={onClose}
    >
      <div
        className="bg-white w-full rounded-t-2xl p-4 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Select ID type:
        </h3>
        <div className="space-y-2">
          <div
            className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 cursor-pointer"
            onClick={() => handleSelect("id_card")}
          >
            <label
              htmlFor="id_card"
              className="font-medium text-gray-700 cursor-pointer"
            >
              Cambodian ID Card
            </label>
            <input
              type="radio"
              id="id_card"
              name="idType"
              checked={selectedType === "id_card"}
              readOnly
              className="h-5 w-5 text-red-600 border-gray-300 focus:ring-red-500"
            />
          </div>
          <div
            className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 cursor-pointer"
            onClick={() => handleSelect("passport")}
          >
            <label
              htmlFor="passport"
              className="font-medium text-gray-700 cursor-pointer"
            >
              Passport
            </label>
            <input
              type="radio"
              id="passport"
              name="idType"
              checked={selectedType === "passport"}
              readOnly
              className="h-5 w-5 text-red-600 border-gray-300 focus:ring-red-500"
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
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-6 text-center max-w-sm w-full">
      <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h3 className="text-xl font-bold text-red-500 mb-2">Failed</h3>
      <p className="text-gray-600 mb-6">{message}</p>
      <button
        onClick={onClose}
        className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
      >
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
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-6 text-center max-w-sm w-full">
      <div className="relative w-24 h-24 mx-auto mb-4">
        <div className="absolute inset-0 border-4 border-gray-300 rounded-md"></div>
        <User className="w-full h-full text-gray-400 p-2" />
        <CheckCircle className="absolute -top-2 -right-2 w-8 h-8 text-green-500 bg-white rounded-full" />
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        Get Ready to Scan Face
      </h3>
      <p className="text-gray-500 text-sm mb-6">
        Make your account experience more secure by just looking at your camera
      </p>
      <ul className="space-y-4 text-left text-sm text-gray-700 mb-8">
        <li className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-red-500" />
          Ensure camera lens is clean
        </li>
        <li className="flex items-center gap-3">
          <Sun className="w-5 h-5 text-red-500" />
          Choose well-lit space with clear background
        </li>
        <li className="flex items-center gap-3">
          <Ban className="w-5 h-5 text-red-500" />
          No hat, No sunglasses & No mask
        </li>
        <li className="flex items-center gap-3">
          <User className="w-5 h-5 text-red-500" />
          Your selfie will be used as your Metfone...
        </li>
      </ul>
      <button
        onClick={onGetStarted}
        className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold uppercase hover:bg-red-700"
      >
        Get Started
      </button>
    </div>
  </div>
);

export default function EkycScreen() {
  const { setCurrentScreen, ekycStep, setEkycStep, setEkycData, ekycData } =
    useAppStore();
  const [idType, setIdType] = useState<"id_card" | "passport" | null>(null);
  const [frontImage, setFrontImage] = useState<string>(
    ekycData?.frontImage || ""
  );
  const [backImage, setBackImage] = useState<string>(ekycData?.backImage || "");
  const [portraitImage, setPortraitImage] = useState<string>(
    ekycData?.portraitImage || ""
  );
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    match: boolean;
  } | null>(ekycData?.verificationResult || null);
  const [detectedData, setDetectedData] = useState<{
    fullName: string;
    idNumber: string;
    dateOfBirth: string;
    address: string;
  } | null>(ekycData?.detectedData || null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [showIdTypeModal, setShowIdTypeModal] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showSubLimitFailureModal, setShowSubLimitFailureModal] =
    useState(false);

  type ViewState = "reviewing" | "processing" | "error";
  const [viewState, setViewState] = useState<ViewState>("reviewing");
  const [detectionError, setDetectionError] = useState<string | null>(null);

  useEffect(() => {
    const shouldCameraBeOpen =
      (ekycStep === "front_photo" && !frontImage) ||
      (ekycStep === "back_photo" && !backImage && idType === "id_card") ||
      (ekycStep === "portrait" && !portraitImage);
    setIsCameraOpen(shouldCameraBeOpen);
  }, [ekycStep, frontImage, backImage, portraitImage, idType]);

  const handleIdTypeSelect = (type: "id_card" | "passport") => {
    setIdType(type);
    setEkycStep("front_photo");
    setShowIdTypeModal(false);
  };

  const handleCapture = (imageDataUrl: string) => {
    setIsCameraOpen(false);
    setViewState("reviewing");
    setDetectionError(null);

    switch (ekycStep) {
      case "front_photo":
        setFrontImage(imageDataUrl);
        break;
      case "back_photo":
        setBackImage(imageDataUrl);
        break;
      case "portrait":
        setPortraitImage(imageDataUrl);
        break;
    }
  };

  const handleDocumentDetection = async (image: string) => {
    if (!idType || !image) return;
    setViewState("processing");
    try {
      const result = await ekycAPI.detectDocument(image, idType);
      if (result.success && result.data) {
        const idCheck = await ekycAPI.checkIdNumber(result.data.idNumber);
        if (idCheck.subscriptionCount >= 5) {
          setShowSubLimitFailureModal(true);
          setViewState("reviewing");
          return;
        }
        setDetectedData(result.data);
        if (idType === "id_card") {
          switch (ekycStep) {
            case "front_photo":
              setEkycStep("back_photo");
              break;

            case "back_photo":
              setEkycStep("portrait");
              break;

            default:
              setEkycStep("front_photo");
              break;
          }
        } else setShowInstructionsModal(true);
      } else {
        setDetectionError(result.error || "Could not read the document.");
        setViewState("error");
      }
    } catch (error) {
      setDetectionError("An unexpected error occurred.");
      setViewState("error");
    }
  };

  const handleStartFaceScan = () => {
    setShowInstructionsModal(false);
    setEkycStep("portrait");
  };

  const handleFaceVerification = async () => {
    if (!frontImage || !portraitImage) return;
    setViewState("processing");
    try {
      const result = await ekycAPI.verifyFace(frontImage, portraitImage);
      setVerificationResult(result);
      // THAY ĐỔI: Chuyển sang màn hình review mới
      setEkycStep("info_review");
    } catch (error) {
      toast.error("Failed to verify face.");
      setVerificationResult({ success: false, match: false });
      setEkycStep("info_review");
    } finally {
      setViewState("reviewing");
    }
  };

  const handleContinueToPayment = () => {
    if (!detectedData || !idType || !portraitImage) return;
    const finalEkycData: EKYCData = {
      ...detectedData,
      idType,
      frontImage,
      portraitImage,
      backImage: idType === "id_card" ? backImage : undefined,
      verificationResult,
      detectedData,
    };
    setEkycData(finalEkycData);
    setCurrentScreen("payment");
  };

  const handleFullRetry = () => {
    setEkycStep("id_type");
    setIdType(null);
    setFrontImage("");
    setBackImage("");
    setPortraitImage("");
    setDetectedData(null);
    setVerificationResult(null);
    setDetectionError(null);
    setViewState("reviewing");
  };

  const handleBackNavigation = () => {
    setIsCameraOpen(false);
    switch (ekycStep) {
      case "id_type":
        setCurrentScreen("buy_esim");
        break;
      case "front_photo":
        handleFullRetry();
        break;
      case "back_photo":
        setBackImage("");
        setEkycStep("front_photo");
        break;
      case "portrait":
        setPortraitImage("");
        setEkycStep(idType === "id_card" ? "back_photo" : "front_photo");
        break;
      // THAY ĐỔI: Back từ màn hình review sẽ reset toàn bộ
      case "info_review":
        handleFullRetry();
        break;
    }
  };

  const renderStepContent = () => {
    if (isCameraOpen) return null;

    switch (ekycStep) {
      case "id_type":
        return (
          <div>
            <button
              onClick={() => setShowIdTypeModal(true)}
              className="w-full flex items-center justify-between p-3 bg-gray-100 border border-gray-300 rounded-lg text-gray-500"
            >
              <span>
                {idType
                  ? idType === "id_card"
                    ? "Cambodian ID Card"
                    : "Passport"
                  : "Please select ID type"}
              </span>
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        );

      case "front_photo":
      case "back_photo":
      case "portrait":
        let image;
        let onContinue;

        switch (ekycStep) {
          case "front_photo":
            image = frontImage;
            onContinue = () => handleDocumentDetection(frontImage);
            break;
          case "back_photo":
            image = backImage;
            onContinue = () => handleDocumentDetection(backImage);
            break;
          case "portrait":
            image = portraitImage;
            onContinue = handleFaceVerification;
            break;
          default:
            // Xử lý trường hợp mặc định nếu cần
            image = null;
            onContinue = () => {};
            break;
        }
        const onRetake = () => {
          if (ekycStep === "front_photo") setFrontImage("");
          if (ekycStep === "back_photo") setBackImage("");
          if (ekycStep === "portrait") setPortraitImage("");
        };

        if (!image) return null;
        if (viewState === "processing") {
          return (
            <div className="text-center p-8">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-red-600 mb-4" />
              <p className="text-gray-600">
                {ekycStep === "portrait"
                  ? "Verifying face..."
                  : "Processing document..."}
              </p>
            </div>
          );
        }
        return (
          <div className="text-center">
            <div className="relative p-1 border-4 border-dashed border-gray-300 rounded-lg mb-8">
              <img src={image} alt="Captured" className="w-full rounded-md" />
            </div>
            <div className="flex justify-center gap-10">
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={onContinue}
                  className="w-16 h-16 flex items-center justify-center bg-red-600 text-white rounded-full shadow-md hover:bg-red-700"
                >
                  <ArrowRight className="w-8 h-8" />
                </button>
                <span className="text-gray-700 font-medium">Continue</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={onRetake}
                  className="w-16 h-16 flex items-center justify-center bg-white text-red-500 rounded-full shadow-md border hover:bg-gray-100"
                >
                  <Camera className="w-8 h-8" />
                </button>
                <span className="text-gray-700 font-medium">Re-take</span>
              </div>
            </div>
          </div>
        );

      // THÊM MỚI: Giao diện cho màn hình review thông tin
      case "info_review":
        if (!detectedData) return null; // Safeguard
        const info = [
          { label: "ID number:", value: detectedData.idNumber },
          { label: "Full name:", value: detectedData.fullName },
          { label: "Gender:", value: "Male" }, // Placeholder
          { label: "DOB:", value: detectedData.dateOfBirth },
          { label: "Province:", value: "Kandal" }, // Placeholder
          { label: "Nationality:", value: "Cambodia" }, // Placeholder
        ];
        const isMatch = verificationResult?.match === true;

        return (
          <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full">
            <h2 className="text-xl font-bold mb-6 text-gray-800">
              {idType === "id_card"
                ? "ID Card information"
                : "Passport information"}
            </h2>
            <div className="space-y-4 mb-8">
              {info.map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between items-center text-sm border-b pb-2"
                >
                  <span className="text-gray-500">{item.label}</span>
                  <span className="font-medium text-gray-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-start justify-center gap-4 my-4">
              {/* --- Cột Ảnh Giấy Tờ --- */}
              <div className="flex-1 flex flex-col items-center text-center gap-2">
                {/* Container có chiều cao cố định */}
                <div className="h-26 flex items-center justify-center w-full">
                  <img
                    src={frontImage}
                    alt="ID Document"
                    className="h-full w-auto object-contain rounded-lg border-2 border-green-500"
                  />
                </div>
                <div className="flex justify-center items-center flex-col gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <p className="text-sm font-medium text-gray-700">
                    {idType === "id_card"
                      ? "ID Card picture"
                      : "Passport picture"}
                  </p>
                </div>
              </div>

              {/* --- Cột Ảnh Chân Dung --- */}
              <div className="flex-1 flex flex-col items-center text-center gap-2">
                {/* Container có chiều cao cố định BẰNG NHAU */}
                <div className="h-26 flex items-center justify-center w-full">
                  {/* Div vuông để tạo hình tròn */}
                  <div className="h-full aspect-square relative">
                    <img
                      src={portraitImage}
                      alt="Portrait"
                      className={`w-full h-full object-cover rounded-full border-2 ${
                        isMatch ? "border-green-500" : "border-red-500"
                      }`}
                    />
                  </div>
                </div>
                <div className="flex justify-center items-center flex-col gap-2">
                  {isMatch ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  <p className="text-sm font-medium text-gray-700">Portrait</p>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-6">
              {isMatch ? (
                <button
                  onClick={handleContinueToPayment}
                  className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
                >
                  CONTINUE
                </button>
              ) : (
                <button
                  onClick={handleFullRetry}
                  className="w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700"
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
  const step =
    ekycStep === "portrait"
      ? "face"
      : ekycStep === "back_photo"
      ? "back"
      : "front";
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="bg-red-600 px-4 py-3 text-white sticky top-0 z-20">
        <div className="flex items-center">
          <button onClick={handleBackNavigation} className="hover:opacity-80">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-center flex-1">
            Register information
          </h1>
        </div>
      </div>
      <div className="p-4 max-w-md mx-auto w-full flex-1">
        {renderStepContent()}
      </div>

      {showIdTypeModal && (
        <IdTypeSelectionModal
          onSelect={handleIdTypeSelect}
          onClose={() => setShowIdTypeModal(false)}
        />
      )}
      {isCameraOpen && (
        <CameraCapture
          onCapture={handleCapture}
          onCancel={handleBackNavigation}
          step={step}
          idType={idType}
        />
      )}
      {showSubLimitFailureModal && (
        <FailureModal
          onClose={() => {
            setShowSubLimitFailureModal(false);
            handleFullRetry();
          }}
          message="Failure! Your ID card/Passport has been registered with 5 phone numbers already. Please visit the nearest Metfone store to get support."
          buttonText="OK"
        />
      )}
      {viewState === "error" && detectionError && (
        <FailureModal
          onClose={() => {
            setViewState("reviewing");
            setDetectionError(null);
            setFrontImage("");
          }}
          message={detectionError}
          buttonText="Try Again"
        />
      )}
      {showInstructionsModal && (
        <FaceScanInstructionsModal onGetStarted={handleStartFaceScan} />
      )}
    </div>
  );
}
