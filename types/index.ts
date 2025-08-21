export interface PhoneNumber {
  id: string;
  number: string;
  price: number;
  group: 1 | 2 | 3;
  isAvailable: boolean;
}

export interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  data: string;
  validity: string;
  isAvailable: boolean;
}

export interface User {
  id: string;
  name: string;
  idNumber: string;
  dateOfBirth: string;
  phoneNumber: string;
  email?: string;
}

export interface Order {
  id: string;
  orderCode: string;
  phoneNumber: PhoneNumber;
  package?: Package;
  user: User;
  amount: number;
  status: "pending" | "waiting_payment" | "success" | "failed" | "expired";
  createdAt: Date;
  expiredAt?: Date;
  paymentDate?: Date;
  transactionId?: string;
  qrCode?: string;
}

export interface EKYCData {
  idType: "id_card" | "passport";
  frontImage: string;
  backImage?: string;
  portraitImage: string;
  fullName: string;
  idNumber: string;
  dateOfBirth: string;
  address: string;
  verificationResult: {
    success: boolean;
    match: boolean;
  } | null;
  detectedData: {
    fullName: string;
    idNumber: string;
    dateOfBirth: string;
    address: string;
  } | null;
}

export interface DeviceCheck {
  isSupported: boolean;
  deviceModel: string;
  os: "ios" | "android" | "unknown";
}

export interface PaymentInfo {
  accountNumber: string;
  accountName: string;
  amount: number;
  description: string;
}

export interface SearchFilters {
  minPrice: number;
  maxPrice: number;
  searchTerm: string;
}

export interface OrderFilters {
  fromDate: Date;
  toDate: Date;
  status?: Order["status"];
  orderCode?: string;
  phoneNumber?: string;
}
