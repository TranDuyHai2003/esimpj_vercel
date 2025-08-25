import { create } from 'zustand';
import { PhoneNumber, Package, Order, User, EKYCData, DeviceCheck } from '@/types';
import { mockPhoneNumbers, mockPackages, mockOrders } from '@/lib/mockData';

// Định nghĩa các bước eKYC chi tiết, khớp với EkycScreen
type EkycStep =
  | 'id_type'
  | 'front_capture'
  | 'front_review'
  | 'back_capture'
  | 'back_review'
  | 'face_capture'
  | 'face_review'
  | 'info_review';

// Định nghĩa kiểu dữ liệu cho quá trình eKYC đang diễn ra
interface EkycProgress {
  idType: 'id_card' | 'passport' | null;
  frontImage: string;
  backImage: string;
  portraitImage: string;
  detectedData: EKYCData['detectedData'] | null;
  verificationResult: { success: boolean; match: boolean } | null;
}

// Giá trị ban đầu cho trạng thái eKYC, dùng để khởi tạo và reset
const initialEkycProgress: EkycProgress = {
  idType: null,
  frontImage: '',
  backImage: '',
  portraitImage: '',
  detectedData: null,
  verificationResult: null,
};

interface AppState {
  // User and session
  user: User | null;
  isFirstTimeAccess: boolean;
  deviceCheck: DeviceCheck | null;
  
  // Phone numbers and packages
  phoneNumbers: PhoneNumber[];
  packages: Package[];
  selectedPhoneNumber: PhoneNumber | null;
  selectedPackage: Package | null;
  
  // Orders
  orders: Order[];
  currentOrder: Order | null;
  selectedOrder: Order | null;
  
  // EKYC
  ekycData: EKYCData | null; // Dữ liệu eKYC cuối cùng sau khi hoàn thành
  ekycStep: EkycStep; // Bước hiện tại của quy trình eKYC
  ekycProgress: EkycProgress; // Dữ liệu tạm thời trong quá trình eKYC
  
  // UI state
  currentScreen: 'home' | 'buy_esim' | 'search' | 'ekyc' | 'payment' | 'success' | 'orders' | 'order_detail';
  paymentSource: string;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User) => void;
  setFirstTimeAccess: (isFirstTime: boolean) => void;
  setDeviceCheck: (check: DeviceCheck) => void;
  
  setPhoneNumbers: (numbers: PhoneNumber[]) => void;
  setPackages: (packages: Package[]) => void;
  selectPhoneNumber: (number: PhoneNumber | null) => void;
  selectPackage: (pkg: Package | null) => void;
  
  addOrder: (order: Order) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  setCurrentOrder: (order: Order | null) => void;
  selectOrder: (order: Order | null) => void;
  
  setEkycData: (data: EKYCData | null) => void;
  setEkycStep: (step: EkycStep) => void;
  updateEkycProgress: (data: Partial<EkycProgress>) => void; // Action để cập nhật dữ liệu eKYC tạm thời
  resetEkycProgress: () => void; // Action để reset dữ liệu eKYC tạm thời
  
  setCurrentScreen: (screen: AppState['currentScreen']) => void;
  setPaymentSource:(source:string)=> void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Computed values
  getTotalAmount: () => number;
  getDailyPurchaseCount: () => number;
  getPendingOrdersCount: () => number;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  user: null,
  isFirstTimeAccess: true,
  deviceCheck: null,
  
  phoneNumbers: mockPhoneNumbers,
  packages: mockPackages,
  selectedPhoneNumber: null,
  selectedPackage: null,
  
  orders: mockOrders,
  currentOrder: null,
  selectedOrder: null,
  
  ekycData: null,
  ekycStep: 'id_type',
  ekycProgress: initialEkycProgress, // Khởi tạo state eKYC tạm thời
  
  currentScreen: 'home',
  paymentSource: 'ekyc',
  isLoading: false,
  error: null,
  
  // Actions
  setUser: (user) => set({ user }),
  setFirstTimeAccess: (isFirstTime) => set({ isFirstTimeAccess: isFirstTime }),
  setDeviceCheck: (check) => set({ deviceCheck: check }),
  
  setPhoneNumbers: (numbers) => set({ phoneNumbers: numbers }),
  setPackages: (packages) => set({ packages }),
  selectPhoneNumber: (number) => set({ selectedPhoneNumber: number }),
  selectPackage: (pkg) => set({ selectedPackage: pkg }),
  
  addOrder: (order) => set((state) => ({ 
    orders: [order, ...state.orders] 
  })),
  updateOrder: (orderId, updates) => set((state) => ({
    orders: state.orders.map(order => 
      order.id === orderId ? { ...order, ...updates } : order
    ),
    currentOrder: state.currentOrder?.id === orderId 
      ? { ...state.currentOrder, ...updates }
      : state.currentOrder,
    selectedOrder: state.selectedOrder?.id === orderId
      ? { ...state.selectedOrder, ...updates }
      : state.selectedOrder
  })),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  selectOrder: (order) => set({ selectedOrder: order }),
  
  setEkycData: (data) => set({ ekycData: data }),
  setEkycStep: (step) => set({ ekycStep: step }),
  
  updateEkycProgress: (data) => set((state) => ({
    ekycProgress: { ...state.ekycProgress, ...data }
  })),
  resetEkycProgress: () => set({ ekycProgress: initialEkycProgress }),
  
  setCurrentScreen: (screen) => set({ currentScreen: screen }),
  setPaymentSource:(source:string)=>set({paymentSource:source}),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  
  // Computed values
  getTotalAmount: () => {
    const state = get();
    const phonePrice = state.selectedPhoneNumber?.price || 0;
    const packagePrice = state.selectedPackage?.price || 0;
    return phonePrice + packagePrice;
  },
  
  getDailyPurchaseCount: () => {
    const state = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return state.orders.filter(order => 
      order.status === 'success' && 
      new Date(order.createdAt) >= today
    ).length;
  },
  
  getPendingOrdersCount: () => {
    const state = get();
    return state.orders.filter(order => 
      order.status === 'waiting_payment'
    ).length;
  }
}));