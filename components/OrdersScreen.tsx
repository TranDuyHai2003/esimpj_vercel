'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { orderAPI } from '@/services/api';
import { Order, OrderFilters } from '@/types';
import { formatCurrency, formatPhoneNumber } from '@/lib/utils';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Download, 
  Share2, 
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  HelpCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrdersScreen() {
  const { setCurrentScreen, orders } = useAppStore();
  
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<OrderFilters>({
    fromDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    toDate: new Date(),
    status: undefined,
    orderCode: '',
    phoneNumber: ''
  });

  const applyFilters = useCallback(() => {
    let filtered = [...orders];

    // Filter by date range
    filtered = filtered.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= filters.fromDate && orderDate <= filters.toDate;
    });

    // Filter by status
    if (filters.status) {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    // Filter by order code
    if (filters.orderCode) {
      filtered = filtered.filter(order => 
        order.orderCode.toLowerCase().includes(filters.orderCode!.toLowerCase())
      );
    }

    // Filter by phone number
    if (filters.phoneNumber) {
      filtered = filtered.filter(order => 
        order.phoneNumber.number.includes(filters.phoneNumber!)
      );
    }

    setFilteredOrders(filtered);
  }, [orders, filters]);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [orders, filters, applyFilters]);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      await orderAPI.getUserOrders();
      // Note: In a real app, you'd update the store with these orders
      // For now, we'll use the mock data from the store
    } catch (error) {
      console.error('Failed to load orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    applyFilters();
    setShowFilters(false);
  };

  const handleContinueOrder = (order: Order) => {
    if (order.status === 'waiting_payment') {
      setCurrentScreen('payment');
    }
  };

  const handleDownloadQR = (order: Order) => {
    if (order.qrCode) {
      const link = document.createElement('a');
      link.href = order.qrCode;
      link.download = `esim-qr-${order.orderCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR Code downloaded successfully');
    }
  };

  const handleShareQR = (order: Order) => {
    if (order.qrCode && navigator.share) {
      navigator.share({
        title: 'Metfone eSIM QR Code',
        text: `Your eSIM QR Code for order ${order.orderCode}`,
        url: order.qrCode
      });
    } else if (order.qrCode) {
      navigator.clipboard.writeText(order.qrCode);
      toast.success('QR Code URL copied to clipboard');
    }
  };

  const handleShowHelp = () => {
    // Open help modal or navigate to help page
    toast('Help guide will open in a new window');
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'waiting_payment':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'expired':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      case 'waiting_payment':
        return 'text-yellow-600 bg-yellow-50';
      case 'expired':
        return 'text-orange-600 bg-orange-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  const formatExpiryTime = (date: Date) => {
    const now = new Date();
    const expiry = new Date(date);
    const diffMs = expiry.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins <= 0) return 'Expired';
    if (diffMins < 60) return `${diffMins}m remaining`;
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours}h ${diffMins % 60}m remaining`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen('buy_esim')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">My Orders</h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
          >
            <Filter className="w-5 h-5" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      <div className="p-4 max-w-md mx-auto">
        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Search & Filter</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                  <input
                    type="date"
                    value={filters.fromDate.toISOString().split('T')[0]}
                    onChange={(e) => setFilters({...filters, fromDate: new Date(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                  <input
                    type="date"
                    value={filters.toDate.toISOString().split('T')[0]}
                    onChange={(e) => setFilters({...filters, toDate: new Date(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters({...filters, status: e.target.value as Order['status'] || undefined})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="waiting_payment">Waiting for Payment</option>
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Code</label>
                <input
                  type="text"
                  value={filters.orderCode}
                  onChange={(e) => setFilters({...filters, orderCode: e.target.value})}
                  placeholder="Enter order code"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={filters.phoneNumber}
                  onChange={(e) => setFilters({...filters, phoneNumber: e.target.value})}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleSearch}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">Try adjusting your search criteria</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg p-4 shadow-sm">
                {/* Order Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(order.status)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
                </div>

                {/* Order Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Code:</span>
                    <span className="font-mono font-medium">{order.orderCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone Number:</span>
                    <span className="font-medium">{formatPhoneNumber(order.phoneNumber.number)}</span>
                  </div>
                  {order.package && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Package:</span>
                      <span className="font-medium">{order.package.name}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-bold text-blue-600">{formatCurrency(order.amount)}</span>
                  </div>
                </div>

                {/* Status-specific information */}
                {order.status === 'waiting_payment' && order.expiredAt && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-yellow-600" />
                      <span className="text-sm text-yellow-800">
                        {formatExpiryTime(order.expiredAt)}
                      </span>
                    </div>
                  </div>
                )}

                {order.status === 'success' && order.paymentDate && (
                  <div className="text-sm text-gray-600 mb-3">
                    <div className="flex justify-between">
                      <span>Payment Date:</span>
                      <span>{formatDate(order.paymentDate)}</span>
                    </div>
                    {order.transactionId && (
                      <div className="flex justify-between">
                        <span>Transaction ID:</span>
                        <span className="font-mono text-xs">{order.transactionId}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  {order.status === 'waiting_payment' && (
                    <button
                      onClick={() => handleContinueOrder(order)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Continue Payment
                    </button>
                  )}

                  {order.status === 'success' && order.qrCode && (
                    <>
                      <button
                        onClick={() => handleDownloadQR(order)}
                        className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => handleShareQR(order)}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                    </>
                  )}

                  {order.status === 'success' && (
                    <button
                      onClick={handleShowHelp}
                      className="px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <HelpCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
