import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'canceled';
export type TicketStatus = 'open' | 'closed' | 'answered';

export interface User {
  id: number;
  username: string;
  email: string;
  balance: number;
  isAdmin: boolean;
  isBanned: boolean;
  createdAt: string;
}

export interface Order {
  id: number;
  userId: number;
  service: string;
  serviceId?: string | null;
  link: string;
  quantity: number;
  price: number;
  status: OrderStatus;
  externalOrderId?: string | null;
  startCount?: string | null;
  remains?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface MandovdService {
  service: number;
  name: string;
  type: string;
  category: string;
  rate: string;
  min: string;
  max: string;
  refill: boolean;
  cancel: boolean;
}

export interface FundRequest {
  id: number;
  userId: number;
  amount: number;
  method: string;
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Message {
  id: number;
  ticketId: number;
  sender: 'user' | 'admin';
  text: string;
  timestamp: string;
}

export interface Ticket {
  id: number;
  userId: number;
  subject: string;
  status: TicketStatus;
  messages?: Message[];
  createdAt: string;
  lastUpdated: string;
  unreadUser: boolean;
  unreadAdmin: boolean;
}

export interface GlobalAnnouncement {
  id: number;
  title: string;
  message: string;
  active: boolean;
  updatedAt: string;
}

interface AppState {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  logout: () => void;
  refreshCurrentUser: () => Promise<void>;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
      logout: () => set({ currentUser: null }),
      refreshCurrentUser: async () => {
        const currentUser = get().currentUser;
        if (currentUser && currentUser.id !== 0) {
          try {
            const updatedUser = await api.getUserById(currentUser.id);
            set({ currentUser: updatedUser });
          } catch (error) {
            console.error('Failed to refresh user:', error);
          }
        }
      },
    }),
    {
      name: 'smm-panel-auth',
    }
  )
);

// API Functions
const API_BASE = '/api';

export const api = {
  // Auth
  register: async (username: string, phone: string, password: string) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, phone, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data.user;
  },

  async login(username: string, password: string): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.user;
  },

  async adminLogin(password: string): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.user;
  },

  // Users
  async getAllUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/users`);
    return res.json();
  },

  getUserById: async (id: number): Promise<User> => {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async banUser(id: number): Promise<void> {
    await fetch(`${API_BASE}/users/${id}/ban`, { method: 'POST' });
  },

  async unbanUser(id: number): Promise<void> {
    await fetch(`${API_BASE}/users/${id}/unban`, { method: 'POST' });
  },

  async addFundsToUser(id: number, amount: number): Promise<void> {
    await fetch(`${API_BASE}/users/${id}/add-funds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    });
  },

  // Orders
  async getAllOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/orders`);
    return res.json();
  },

  async getUserOrders(userId: number): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/orders/user/${userId}`);
    return res.json();
  },

  async createOrder(userId: number, service: string, link: string, quantity: number, price: number, notes?: string, serviceId?: string): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, service, serviceId, link, quantity, price, notes }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async syncOrderStatus(orderId: number): Promise<{ success: boolean; status: string; startCount?: string; remains?: string }> {
    const res = await fetch(`${API_BASE}/orders/${orderId}/sync`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async getMandovdServices(): Promise<MandovdService[]> {
    const res = await fetch(`${API_BASE}/mandovd/services`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async getMandovdBalance(): Promise<{ balance: string; currency: string }> {
    const res = await fetch(`${API_BASE}/mandovd/balance`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async updateOrderStatus(id: number, status: string): Promise<void> {
    await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  },

  // Fund Requests
  async getAllFundRequests(): Promise<FundRequest[]> {
    const res = await fetch(`${API_BASE}/fund-requests`);
    return res.json();
  },

  async getUserFundRequests(userId: number): Promise<FundRequest[]> {
    const res = await fetch(`${API_BASE}/fund-requests/user/${userId}`);
    return res.json();
  },

  createFundRequest: async (userId: number, amount: number, transactionId: string) => {
    const res = await fetch("/api/fund-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount, transactionId }),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async approveFundRequest(id: number): Promise<void> {
    await fetch(`${API_BASE}/fund-requests/${id}/approve`, { method: 'POST' });
  },

  async rejectFundRequest(id: number): Promise<void> {
    await fetch(`${API_BASE}/fund-requests/${id}/reject`, { method: 'POST' });
  },

  // Tickets
  async getAllTickets(): Promise<Ticket[]> {
    const res = await fetch(`${API_BASE}/tickets`);
    return res.json();
  },

  async getUserTickets(userId: number): Promise<Ticket[]> {
    const res = await fetch(`${API_BASE}/tickets/user/${userId}`);
    return res.json();
  },

  async getTicket(id: number): Promise<{ ticket: Ticket; messages: Message[] }> {
    const res = await fetch(`${API_BASE}/tickets/${id}`);
    return res.json();
  },

  async createTicket(userId: number, subject: string, initialMessage: string): Promise<Ticket> {
    const res = await fetch(`${API_BASE}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, subject, initialMessage }),
    });
    return res.json();
  },

  async replyTicket(id: number, text: string, sender: 'user' | 'admin'): Promise<Message> {
    const res = await fetch(`${API_BASE}/tickets/${id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sender }),
    });
    return res.json();
  },

  async markTicketRead(id: number, isAdmin: boolean): Promise<void> {
    await fetch(`${API_BASE}/tickets/${id}/read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAdmin }),
    });
  },

  async closeTicket(id: number): Promise<void> {
    await fetch(`${API_BASE}/tickets/${id}/close`, { method: 'POST' });
  },

  // Announcements
  async getActiveAnnouncement(): Promise<GlobalAnnouncement | null> {
    const res = await fetch(`${API_BASE}/announcements/active`);
    return res.json();
  },

  async setAnnouncement(title: string, message: string): Promise<GlobalAnnouncement> {
    const res = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, message }),
    });
    return res.json();
  },
};