import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatPhoneNumber(phone: string): string {
  // Format phone number for display
  if (phone.length === 10) {
    return `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
  }
  return phone;
}

export function generateOrderCode(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `MF${timestamp.slice(-6)}${random}`;
}

export function isValidPhoneNumber(phone: string): boolean {
  // Basic validation for Cambodian phone numbers
  const phoneRegex = /^[0-9]{9,10}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}
