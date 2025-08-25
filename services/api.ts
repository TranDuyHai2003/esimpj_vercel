import { PhoneNumber, Package, Order, EKYCData, DeviceCheck, SearchFilters, OrderFilters } from '@/types';
import { generateOrderCode } from '@/lib/utils';
import { mockPhoneNumbers, mockPackages, mockOrders } from '@/lib/mockData';

const mockDelay = (ms: number = 1000) => new Promise(resolve => setTimeout(resolve, ms));

export const phoneNumberAPI = {
  getRecommended: async (): Promise<PhoneNumber[]> => {
    await mockDelay(800);
    return mockPhoneNumbers.slice(0, 15);
  },
  search: async (filters: SearchFilters): Promise<PhoneNumber[]> => {
    await mockDelay(1200);
    let filtered = [...mockPhoneNumbers];
    if (filters.searchTerm) {
      filtered = filtered.filter(number => 
        number.number.includes(filters.searchTerm)
      );
    }
    filtered = filtered.filter(number => 
      number.price >= filters.minPrice && number.price <= filters.maxPrice
    );
    if (filtered.length > 30) {
      const shuffled = filtered.sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 30);
    }
    return filtered;
  },
  block: async (phoneNumberId: string): Promise<{ success: boolean }> => {
    await mockDelay(500);
    return { success: true };
  },
};

export const packageAPI = {
  getAvailable: async (): Promise<Package[]> => {
    await mockDelay(600);
    return mockPackages;
  },
};

export const ekycAPI = {
  checkDevice: async (deviceModel: string): Promise<DeviceCheck> => {
    await mockDelay(1500);
    const isSupported = deviceModel.toLowerCase().includes('iphone') || 
                       deviceModel.toLowerCase().includes('samsung') ||
                       deviceModel.toLowerCase().includes('pixel') ||
                       deviceModel.toLowerCase().includes('oneplus');
    const os = deviceModel.toLowerCase().includes('iphone') ? 'ios' : 'android';
    return { isSupported, deviceModel, os: isSupported ? os : 'unknown' };
  },
  detectDocument: async (image: string, idType: 'id_card' | 'passport'): Promise<{
    success: boolean;
    data?: { fullName: string; idNumber: string; dateOfBirth: string; address: string; };
    error?: string;
  }> => {
    await mockDelay(0);
    if (Math.random() > 0.1) { // 95% success rate
      return {
        success: true,
        data: {
          fullName: 'MEAN MAI',
          idNumber: '02097839101',
          dateOfBirth: '1987-08-19',
          address: 'Phnom Penh, Cambodia'
        }
      };
    } else {
      return {
        success: false,
        error: 'Unable to detect document information. Please ensure the image is clear and well-lit.'
      };
    }
  },
  verifyFace: async (idImage: string, portraitImage: string): Promise<{
    success: boolean;
    match: boolean;
    error?: string;
  }> => {
    await mockDelay(0);
    if (Math.random() > 0.1) {
      const match = Math.random() > 0.15;
      return { success: true, match };
    } else {
      return { success: false, match: false, error: 'Face verification failed. Please try again.' };
    }
  },
  checkIdNumber: async (idNumber: string): Promise<{
    subscriptionCount: number;
    isValid: boolean;
  }> => {
    await mockDelay(0);
    const subscriptionCount = Math.floor(Math.random() * 6); // Randomly returns 0, 1, 2, 3, 4, or 5
    return { subscriptionCount, isValid: subscriptionCount < 5 };
  },
};

export const orderAPI = {
  create: async (orderData: {
    phoneNumberId: string;
    packageId?: string;
    ekycData: EKYCData;
  }): Promise<Order> => {
    await mockDelay(1500);
    const phoneNumber = mockPhoneNumbers.find(p => p.id === orderData.phoneNumberId);
    const package_ = orderData.packageId ? mockPackages.find(p => p.id === orderData.packageId) : undefined;
    if (!phoneNumber) throw new Error('Phone number not found');
    const amount = phoneNumber.price + (package_?.price || 0);
    const newOrder: Order = {
      id: Date.now().toString(),
      orderCode: generateOrderCode(),
      phoneNumber,
      package: package_,
      user: {
        id: '1',
        name: orderData.ekycData.fullName,
        idNumber: orderData.ekycData.idNumber,
        dateOfBirth: orderData.ekycData.dateOfBirth,
        phoneNumber: phoneNumber.number
      },
      amount,
      status: 'waiting_payment',
      createdAt: new Date(),
      expiredAt: new Date(Date.now() + 15 * 60 * 1000)
    };
    return newOrder;
  },
  getUserOrders: async (filters?: OrderFilters): Promise<Order[]> => {
    await mockDelay(800);
    return mockOrders;
  },
  getById: async (orderId: string): Promise<Order> => {
    await mockDelay(500);
    const order = mockOrders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');
    return order;
  },
  updateStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
    await mockDelay(500);
    const order = mockOrders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');
    return { ...order, status };
  },
};

export const paymentAPI = {
  getAccountInfo: async (amount: number): Promise<{
    accountNumber: string;
    accountName: string;
    amount: number;
    description: string;
  }> => {
    await mockDelay(800);
    return {
      accountNumber: '1234567890',
      accountName: 'METFONE E-SIM',
      amount,
      description: `Payment for eSIM - Order ${generateOrderCode()}`
    };
  },
  process: async (orderId: string): Promise<{
    success: boolean;
    transactionId?: string;
    deeplink?: string;
    error?: string;
  }> => {
    // THAY ĐỔI: Giảm độ trễ xử lý từ 3000ms xuống 500ms
    await mockDelay(500); 
    if (Math.random() > 0.15) {
      return { success: true, transactionId: `TXN${Date.now()}`, deeplink: 'aba://payment' };
    } else {
      return { success: false, error: 'Payment was declined.' };
    }
  },
  checkStatus: async (transactionId: string): Promise<{
    status: 'pending' | 'success' | 'failed';
    orderId?: string;
  }> => {
    // THAY ĐỔI: Giảm độ trễ mỗi lần kiểm tra từ 1000ms xuống 500ms
    await mockDelay(500); 
    const random = Math.random();
    
    // THAY ĐỔI: Tăng tỷ lệ thành công/thất bại để giảm số lần phải chờ 'pending'
    if (random > 0.3) return { status: 'success', orderId: '1' }; // 70% chance of success
    else if (random > 0.15) return { status: 'failed' }; // 15% chance of failure
    else return { status: 'pending' }; // 15% chance of pending
  },
};

export const simAPI = {
  register: async (orderId: string): Promise<{
    success: boolean;
    qrCode?: string;
    error?: string;
  }> => {
    // THAY ĐỔI: Giảm độ trễ đăng ký SIM từ 2000ms xuống 500ms
    await mockDelay(500); 
    if (Math.random() > 0.05) {
      const mockQRCode = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      return { success: true, qrCode: mockQRCode };
    } else {
      return { success: false, error: 'Failed to register SIM. Please contact support.' };
    }
  },
};

export const limitAPI = {
  checkDailyLimit: async (): Promise<{
    canPurchase: boolean;
    dailyCount: number;
    maxDaily: number;
  }> => {
    await mockDelay(500);
    const dailyCount = Math.floor(Math.random() * 5);
    const maxDaily = 5;
    return { canPurchase: dailyCount < maxDaily, dailyCount, maxDaily };
  },
  checkPendingLimit: async (): Promise<{
    canCreateOrder: boolean;
    pendingCount: number;
    maxPending: number;
  }> => {
    await mockDelay(500);
    const pendingCount = Math.floor(Math.random() * 5);
    const maxPending = 5;
    return { canCreateOrder: pendingCount < maxPending, pendingCount, maxPending };
  },
};