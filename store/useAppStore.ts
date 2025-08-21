import { create } from 'zustand';
import { PhoneNumber, Package, Order, User, EKYCData, DeviceCheck } from '@/types';
import { mockPhoneNumbers, mockPackages, mockOrders } from '@/lib/mockData';

type EkycStep = 'id_type' | 'front_photo' | 'back_photo' | 'portrait' | 'info_review' | 'verification' | 'complete';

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
  ekycData: EKYCData | null;
  ekycStep: EkycStep;
  
  // UI state
  currentScreen: 'home' | 'buy_esim' | 'search' | 'ekyc' | 'payment' | 'success' | 'orders' | 'order_detail';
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
  
  setCurrentScreen: (screen: AppState['currentScreen']) => void;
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
  
  currentScreen: 'home',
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
  
  setCurrentScreen: (screen) => set({ currentScreen: screen }),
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