import { PhoneNumber, Package, Order, EKYCData, DeviceCheck, SearchFilters, OrderFilters } from '@/types';
import { generateOrderCode } from '@/lib/utils';
import { mockPhoneNumbers, mockPackages, mockOrders } from '@/lib/mockData';

// Mock delay to simulate API calls
const mockDelay = (ms: number = 1000) => new Promise(resolve => setTimeout(resolve, ms));

// Phone number and package APIs
export const phoneNumberAPI = {
  // Get recommended phone numbers
  getRecommended: async (): Promise<PhoneNumber[]> => {
    await mockDelay(800);
    return mockPhoneNumbers.slice(0, 15); // Return first 15 numbers
  },

  // Search phone numbers
  search: async (filters: SearchFilters): Promise<PhoneNumber[]> => {
    await mockDelay(1200);
    
    let filtered = [...mockPhoneNumbers];
    
    // Filter by search term
    if (filters.searchTerm) {
      filtered = filtered.filter(number => 
        number.number.includes(filters.searchTerm)
      );
    }
    
    // Filter by price range
    filtered = filtered.filter(number => 
      number.price >= filters.minPrice && number.price <= filters.maxPrice
    );
    
    // Return random 30 numbers if more than 30 results
    if (filtered.length > 30) {
      const shuffled = filtered.sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 30);
    }
    
    return filtered;
  },

  // Block phone number for purchase
  block: async (phoneNumberId: string): Promise<{ success: boolean }> => {
    await mockDelay(500);
    return { success: true };
  },
};

export const packageAPI = {
  // Get available packages
  getAvailable: async (): Promise<Package[]> => {
    await mockDelay(600);
    return mockPackages;
  },
};

// EKYC APIs
export const ekycAPI = {
  // Check device compatibility
  checkDevice: async (deviceModel: string): Promise<DeviceCheck> => {
    await mockDelay(1500);
    
    const isSupported = deviceModel.toLowerCase().includes('iphone') || 
                       deviceModel.toLowerCase().includes('samsung') ||
                       deviceModel.toLowerCase().includes('pixel') ||
                       deviceModel.toLowerCase().includes('oneplus');
    
    const os = deviceModel.toLowerCase().includes('iphone') ? 'ios' : 'android';
    
    return {
      isSupported,
      deviceModel,
      os: isSupported ? os : 'unknown'
    };
  },

  // Detect document information
  detectDocument: async (image: string, idType: 'id_card' | 'passport'): Promise<{
    success: boolean;
    data?: {
      fullName: string;
      idNumber: string;
      dateOfBirth: string;
      address: string;
    };
    error?: string;
  }> => {
    await mockDelay(2000);
    
    // Simulate 95% success rate
    if (Math.random() > 0.05) {
      return {
        success: true,
        data: {
          fullName: 'John Doe',
          idNumber: '123456789',
          dateOfBirth: '1990-01-01',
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

  // Verify face match
  verifyFace: async (idImage: string, portraitImage: string): Promise<{
    success: boolean;
    match: boolean;
    error?: string;
  }> => {
    await mockDelay(2500);
    
    // Simulate 90% success rate with 85% match rate
    if (Math.random() > 0.1) {
      const match = Math.random() > 0.15;
      return {
        success: true,
        match
      };
    } else {
      return {
        success: false,
        match: false,
        error: 'Face verification failed. Please try again with better lighting.'
      };
    }
  },

  // Check ID number with Metfone
  checkIdNumber: async (idNumber: string): Promise<{
    subscriptionCount: number;
    isValid: boolean;
  }> => {
    await mockDelay(1000);
    
    // Simulate random subscription count (0-4, max 5 allowed)
    const subscriptionCount = Math.floor(Math.random() * 5);
    
    return {
      subscriptionCount,
      isValid: subscriptionCount < 5
    };
  },
};

// Order APIs
export const orderAPI = {
  // Create new order
  create: async (orderData: {
    phoneNumberId: string;
    packageId?: string;
    ekycData: EKYCData;
  }): Promise<Order> => {
    await mockDelay(1500);
    
    const phoneNumber = mockPhoneNumbers.find(p => p.id === orderData.phoneNumberId);
    const package_ = orderData.packageId ? mockPackages.find(p => p.id === orderData.packageId) : undefined;
    
    if (!phoneNumber) {
      throw new Error('Phone number not found');
    }
    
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
      expiredAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes from now
    };
    
    return newOrder;
  },

  // Get user orders
  getUserOrders: async (filters?: OrderFilters): Promise<Order[]> => {
    await mockDelay(800);
    return mockOrders;
  },

  // Get order by ID
  getById: async (orderId: string): Promise<Order> => {
    await mockDelay(500);
    const order = mockOrders.find(o => o.id === orderId);
    if (!order) {
      throw new Error('Order not found');
    }
    return order;
  },

  // Update order status
  updateStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
    await mockDelay(500);
    const order = mockOrders.find(o => o.id === orderId);
    if (!order) {
      throw new Error('Order not found');
    }
    return { ...order, status };
  },
};

// Payment APIs
export const paymentAPI = {
  // Get payment account info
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

  // Process payment
  process: async (orderId: string): Promise<{
    success: boolean;
    transactionId?: string;
    deeplink?: string;
    error?: string;
  }> => {
    await mockDelay(3000);
    
    // Simulate 85% success rate
    if (Math.random() > 0.15) {
      return {
        success: true,
        transactionId: `TXN${Date.now()}`,
        deeplink: 'aba://payment?amount=100&description=Metfone%20eSIM'
      };
    } else {
      return {
        success: false,
        error: 'Payment was declined. Please check your account balance and try again.'
      };
    }
  },

  // Check payment status
  checkStatus: async (transactionId: string): Promise<{
    status: 'pending' | 'success' | 'failed';
    orderId?: string;
  }> => {
    await mockDelay(1000);
    
    // Simulate payment status progression
    const random = Math.random();
    if (random > 0.8) {
      return { status: 'success', orderId: '1' };
    } else if (random > 0.6) {
      return { status: 'failed' };
    } else {
      return { status: 'pending' };
    }
  },
};

// SIM registration API
export const simAPI = {
  // Register SIM and deduct stock
  register: async (orderId: string): Promise<{
    success: boolean;
    qrCode?: string;
    error?: string;
  }> => {
    await mockDelay(2000);
    
    // Simulate 95% success rate
    if (Math.random() > 0.05) {
      // Generate a mock QR code (base64 encoded small image)
      const mockQRCode = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      
      return {
        success: true,
        qrCode: mockQRCode
      };
    } else {
      return {
        success: false,
        error: 'Failed to register SIM. Please contact customer support.'
      };
    }
  },
};

// Limit checking API
export const limitAPI = {
  // Check daily purchase limit
  checkDailyLimit: async (): Promise<{
    canPurchase: boolean;
    dailyCount: number;
    maxDaily: number;
    error?: string;
  }> => {
    await mockDelay(500);
    
    const dailyCount = Math.floor(Math.random() * 6); // 0-5
    const maxDaily = 5;
    
    return {
      canPurchase: dailyCount < maxDaily,
      dailyCount,
      maxDaily
    };
  },

  // Check pending orders limit
  checkPendingLimit: async (): Promise<{
    canCreateOrder: boolean;
    pendingCount: number;
    maxPending: number;
    error?: string;
  }> => {
    await mockDelay(500);
    
    const pendingCount = Math.floor(Math.random() * 6); // 0-5
    const maxPending = 5;
    
    return {
      canCreateOrder: pendingCount < maxPending,
      pendingCount,
      maxPending
    };
  },
};
