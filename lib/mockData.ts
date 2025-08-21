import { PhoneNumber, Package, Order } from '@/types';

export const mockPhoneNumbers: PhoneNumber[] = [
  {
    id: '1',
    number: '0123456789',
    price: 50,
    group: 1,
    isAvailable: true
  },
  {
    id: '2',
    number: '0123456790',
    price: 75,
    group: 1,
    isAvailable: true
  },
  {
    id: '3',
    number: '0123456791',
    price: 100,
    group: 1,
    isAvailable: true
  },
  {
    id: '4',
    number: '0123456792',
    price: 150,
    group: 2,
    isAvailable: true
  },
  {
    id: '5',
    number: '0123456793',
    price: 200,
    group: 2,
    isAvailable: true
  },
  {
    id: '6',
    number: '0123456794',
    price: 250,
    group: 2,
    isAvailable: true
  },
  {
    id: '7',
    number: '0123456795',
    price: 500,
    group: 3,
    isAvailable: true
  },
  {
    id: '8',
    number: '0123456796',
    price: 750,
    group: 3,
    isAvailable: true
  },
  {
    id: '9',
    number: '0123456797',
    price: 1000,
    group: 3,
    isAvailable: true
  },
  {
    id: '10',
    number: '0123456798',
    price: 1200,
    group: 3,
    isAvailable: true
  }
];

export const mockPackages: Package[] = [
  {
    id: '1',
    name: 'Data Giga Weekly 1',
    description: '1GB + 3000 SMS',
    price: 1.02,
    data: '1GB',
    validity: '7 days',
    isAvailable: true
  },
  {
    id: '2', 
    name: 'Data Giga Weekly 1.5',
    description: '1.5GB + Voice/SMS',
    price: 1.52,
    data: '1.5GB',
    validity: '7 days',
    isAvailable: true
  },
  {
    id: '3',
    name: 'Data Giga Monthly 4',
    description: '4GB + 3000 SMS + 5000 SMS',
    price: 4.07,
    data: '4GB',
    validity: '30 days',
    isAvailable: true
  },
  {
    id: '4',
    name: 'Data Giga Monthly 8',
    description: '8GB Data Plan',
    price: 8.14,
    data: '8GB',
    validity: '30 days',
    isAvailable: true
  },
  {
    id: '5',
    name: 'Data Giga Monthly 10',
    description: '10GB + Voice/SMS',
    price: 10.17,
    data: '10GB',
    validity: '30 days',
    isAvailable: true
  }
];

export const mockOrders: Order[] = [
  {
    id: '1',
    orderCode: 'MF123456',
    phoneNumber: mockPhoneNumbers[0],
    package: mockPackages[0],
    user: {
      id: '1',
      name: 'John Doe',
      idNumber: '123456789',
      dateOfBirth: '1990-01-01',
      phoneNumber: '0123456789'
    },
    amount: 55,
    status: 'success',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000), // 5 minutes after creation
    transactionId: 'TXN123456789',
    qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
  },
  {
    id: '2',
    orderCode: 'MF123457',
    phoneNumber: mockPhoneNumbers[1],
    user: {
      id: '1',
      name: 'John Doe',
      idNumber: '123456789',
      dateOfBirth: '1990-01-01',
      phoneNumber: '0123456789'
    },
    amount: 75,
    status: 'waiting_payment',
    createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    expiredAt: new Date(Date.now() + 5 * 60 * 1000) // expires in 5 minutes
  },
  {
    id: '3',
    orderCode: 'MF123458',
    phoneNumber: mockPhoneNumbers[2],
    package: mockPackages[1],
    user: {
      id: '1',
      name: 'John Doe',
      idNumber: '123456789',
      dateOfBirth: '1990-01-01',
      phoneNumber: '0123456789'
    },
    amount: 115,
    status: 'failed',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    id: '4',
    orderCode: 'MF123459',
    phoneNumber: mockPhoneNumbers[3],
    user: {
      id: '1',
      name: 'John Doe',
      idNumber: '123456789',
      dateOfBirth: '1990-01-01',
      phoneNumber: '0123456789'
    },
    amount: 150,
    status: 'expired',
    createdAt: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
    expiredAt: new Date(Date.now() - 5 * 60 * 1000) // expired 5 minutes ago
  }
];
