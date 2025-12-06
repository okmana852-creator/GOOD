import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertOrderSchema, insertFundRequestSchema, insertTicketSchema, insertMessageSchema } from "@shared/schema";

const MANDOVD_API_URL = "https://mandovd.com/api/v2";
const MANDOVD_API_KEY = process.env.MANDOVD_API_KEY;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';

interface MandovdService {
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

interface MandovdOrderResponse {
  order?: number;
  error?: string;
}

interface MandovdStatusResponse {
  charge?: string;
  start_count?: string;
  status?: string;
  remains?: string;
  currency?: string;
  error?: string;
}

interface MandovdBalanceResponse {
  balance: string;
  currency: string;
}

class MandovdApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'MandovdApiError';
  }
}

async function mandovdRequest(params: Record<string, string>) {
  if (!MANDOVD_API_KEY) {
    throw new MandovdApiError('MANDOVD_API_KEY is not configured', 503);
  }

  const formData = new URLSearchParams();
  formData.append('key', MANDOVD_API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    formData.append(key, value);
  });

  const response = await fetch(MANDOVD_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    throw new MandovdApiError(`Mandovd API request failed with status ${response.status}`, response.status);
  }

  return response.json();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ========== AUTH ROUTES ==========
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, phone, password } = req.body;
      
      // التحقق من صحة رقم الهاتف
      if (!phone || phone.length !== 11 || !/^\d+$/.test(phone)) {
        return res.status(400).json({ error: "رقم الهاتف يجب أن يتكون من 11 رقم" });
      }
      
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "اسم المستخدم موجود بالفعل" });
      }
      
      const user = await storage.createUser({ username, email: phone, password, balance: 0, isAdmin: false, isBanned: false });
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء الحساب" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
      }
      
      if (user.isBanned) {
        return res.status(403).json({ error: "تم حظر حسابك" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ error: "فشل في تسجيل الدخول" });
    }
  });

  app.post("/api/auth/admin", async (req, res) => {
    try {
      const { password } = req.body;
      
      if (!ADMIN_PASSWORD || ADMIN_PASSWORD === 'changeme') {
        console.warn('Warning: ADMIN_PASSWORD not set or using default. Please set ADMIN_PASSWORD environment variable.');
      }
      
      if (password === ADMIN_PASSWORD) {
        res.json({ 
          user: { 
            id: 0, 
            username: "Admin", 
            email: "admin@example.com", 
            balance: 999999, 
            isAdmin: true, 
            isBanned: false 
          } 
        });
      } else {
        res.status(401).json({ error: "كلمة المرور غير صحيحة" });
      }
    } catch (error) {
      res.status(500).json({ error: "فشل في تسجيل الدخول" });
    }
  });

  // ========== USERS ROUTES ==========
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users.map(u => ({ ...u, password: undefined })));
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب المستخدمين" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUserById(id);
      if (!user) {
        return res.status(404).json({ error: "المستخدم غير موجود" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب المستخدم" });
    }
  });

  app.post("/api/users/:id/ban", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.banUser(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في حظر المستخدم" });
    }
  });

  app.post("/api/users/:id/unban", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.unbanUser(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في إلغاء حظر المستخدم" });
    }
  });

  app.post("/api/users/:id/add-funds", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { amount } = req.body;
      const user = await storage.getUserById(id);
      if (!user) {
        return res.status(404).json({ error: "المستخدم غير موجود" });
      }
      await storage.updateUserBalance(id, user.balance + amount);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في إضافة الرصيد" });
    }
  });

  // ========== ORDERS ROUTES ==========
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب الطلبات" });
    }
  });

  app.get("/api/orders/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const orders = await storage.getOrdersByUser(userId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب الطلبات" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { userId, service, serviceId, link, quantity, price, notes } = req.body;
      
      const user = await storage.getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: "المستخدم غير موجود" });
      }
      
      if (user.balance < price) {
        return res.status(400).json({ error: "رصيدك غير كافي" });
      }

      if (serviceId && !MANDOVD_API_KEY) {
        return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم" });
      }
      
      await storage.updateUserBalance(userId, user.balance - price);
      
      let order = await storage.createOrder({ 
        userId, 
        service, 
        serviceId: serviceId || null,
        link, 
        quantity, 
        price, 
        status: "pending", 
        externalOrderId: null,
        startCount: null,
        remains: null,
        notes: notes || null 
      });

      if (serviceId) {
        try {
          const apiResult = await mandovdRequest({
            action: 'add',
            service: serviceId.toString(),
            link,
            quantity: quantity.toString()
          }) as MandovdOrderResponse;

          if (apiResult.order) {
            await storage.updateOrderExternalId(order.id, apiResult.order.toString());
            await storage.updateOrderStatus(order.id, "processing");
            const updatedOrder = await storage.getOrderById(order.id);
            if (updatedOrder) order = updatedOrder;
          } else if (apiResult.error) {
            await storage.updateUserBalance(userId, user.balance);
            await storage.updateOrderStatus(order.id, "failed");
            console.error('Mandovd API error:', apiResult.error);
            return res.status(400).json({ error: `فشل في إنشاء الطلب: ${apiResult.error}` });
          }
        } catch (apiError: any) {
          await storage.updateUserBalance(userId, user.balance);
          await storage.updateOrderStatus(order.id, "failed");
          console.error('Failed to send order to Mandovd API:', apiError);
          if (apiError instanceof MandovdApiError) {
            if (apiError.status === 503) {
              return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم - تم إرجاع رصيدك" });
            }
            if (apiError.status === 401) {
              return res.status(401).json({ error: "مفتاح API غير صالح - يرجى التواصل مع الدعم - تم إرجاع رصيدك" });
            }
          }
          return res.status(500).json({ error: "فشل في إرسال الطلب إلى الخدمة - تم إرجاع رصيدك" });
        }
      }

      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء الطلب" });
    }
  });

  app.post("/api/orders/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      await storage.updateOrderStatus(id, status);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في تحديث حالة الطلب" });
    }
  });

  app.post("/api/orders/:id/sync", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ error: "الطلب غير موجود" });
      }
      
      if (!order.externalOrderId) {
        return res.status(400).json({ error: "هذا الطلب غير مرتبط بـ API خارجي" });
      }

      const result = await mandovdRequest({
        action: 'status',
        order: order.externalOrderId
      }) as MandovdStatusResponse;

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      let status = order.status;
      if (result.status) {
        const statusMap: Record<string, string> = {
          'Pending': 'pending',
          'In progress': 'processing',
          'Processing': 'processing',
          'Completed': 'completed',
          'Partial': 'partial',
          'Canceled': 'canceled',
          'Refunded': 'refunded'
        };
        status = statusMap[result.status] || result.status.toLowerCase();
      }

      await storage.updateOrderFromApi(id, status, result.start_count, result.remains);
      
      res.json({ 
        success: true, 
        status,
        startCount: result.start_count,
        remains: result.remains,
        charge: result.charge
      });
    } catch (error) {
      console.error('Error syncing order status:', error);
      res.status(500).json({ error: "فشل في تحديث حالة الطلب" });
    }
  });

  // ========== FUND REQUESTS ROUTES ==========
  app.get("/api/fund-requests", async (req, res) => {
    try {
      const requests = await storage.getAllFundRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب طلبات الرصيد" });
    }
  });

  app.get("/api/fund-requests/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const requests = await storage.getFundRequestsByUser(userId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب طلبات الرصيد" });
    }
  });

  app.post("/api/fund-requests", async (req, res) => {
    try {
      const { userId, amount, transactionId } = req.body;
      const request = await storage.createFundRequest({ 
        userId, 
        amount, 
        transactionId, 
        method: "vodafone_cash",
        status: "pending"
      });
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء طلب الرصيد" });
    }
  });

  app.post("/api/fund-requests/:id/approve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getFundRequestById(id);
      
      if (!request) {
        return res.status(404).json({ error: "الطلب غير موجود" });
      }
      
      if (request.status === 'approved') {
        return res.status(400).json({ error: "تمت الموافقة على هذا الطلب مسبقاً" });
      }
      
      const user = await storage.getUserById(request.userId);
      if (!user) {
        return res.status(404).json({ error: "المستخدم غير موجود" });
      }
      
      // تحديث رصيد المستخدم
      await storage.updateUserBalance(request.userId, user.balance + request.amount);
      
      // تحديث حالة الطلب إلى موافق عليه
      await storage.updateFundRequestStatus(id, "approved");
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error approving fund request:', error);
      res.status(500).json({ error: "فشل في الموافقة على الطلب" });
    }
  });

  app.post("/api/fund-requests/:id/reject", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.updateFundRequestStatus(id, "rejected");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في رفض الطلب" });
    }
  });

  // ========== TICKETS ROUTES ==========
  app.get("/api/tickets", async (req, res) => {
    try {
      const tickets = await storage.getAllTickets();
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب التذاكر" });
    }
  });

  app.get("/api/tickets/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const tickets = await storage.getTicketsByUser(userId);
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب التذاكر" });
    }
  });

  app.get("/api/tickets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ticket = await storage.getTicketById(id);
      if (!ticket) {
        return res.status(404).json({ error: "التذكرة غير موجودة" });
      }
      const messages = await storage.getMessagesByTicket(id);
      res.json({ ticket, messages });
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب التذكرة" });
    }
  });

  app.post("/api/tickets", async (req, res) => {
    try {
      const { userId, subject, initialMessage } = req.body;
      const ticket = await storage.createTicket({ 
        userId, 
        subject, 
        status: "open",
        unreadUser: false,
        unreadAdmin: true
      });
      
      await storage.createMessage({
        ticketId: ticket.id,
        sender: "user",
        text: initialMessage
      });
      
      res.json(ticket);
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء التذكرة" });
    }
  });

  app.post("/api/tickets/:id/reply", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { text, sender } = req.body;
      
      const message = await storage.createMessage({
        ticketId: id,
        sender,
        text
      });
      
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "فشل في إرسال الرد" });
    }
  });

  app.post("/api/tickets/:id/read", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isAdmin } = req.body;
      await storage.markTicketRead(id, isAdmin);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في تحديث حالة القراءة" });
    }
  });

  app.post("/api/tickets/:id/close", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.updateTicketStatus(id, "closed");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "فشل في إغلاق التذكرة" });
    }
  });

  // ========== ANNOUNCEMENTS ROUTES ==========
  app.get("/api/announcements/active", async (req, res) => {
    try {
      const announcement = await storage.getActiveAnnouncement();
      res.json(announcement || null);
    } catch (error) {
      res.status(500).json({ error: "فشل في جلب الإعلان" });
    }
  });

  app.post("/api/announcements", async (req, res) => {
    try {
      const { title, message, active } = req.body;
      const announcement = await storage.setAnnouncement({ title, message, active: active ?? true });
      res.json(announcement);
    } catch (error) {
      res.status(500).json({ error: "فشل في إنشاء الإعلان" });
    }
  });

  // ========== MANDOVD API ROUTES ==========
  
  app.get("/api/mandovd/services", async (req, res) => {
    try {
      const services = await mandovdRequest({ action: 'services' }) as MandovdService[];
      res.json(services);
    } catch (error: any) {
      console.error('Error fetching Mandovd services:', error);
      if (error instanceof MandovdApiError) {
        if (error.status === 503) {
          return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم" });
        }
        if (error.status === 401) {
          return res.status(401).json({ error: "مفتاح API غير صالح - يرجى التواصل مع الدعم" });
        }
      }
      res.status(500).json({ error: "فشل في جلب الخدمات من API" });
    }
  });

  app.get("/api/mandovd/balance", async (req, res) => {
    try {
      const balance = await mandovdRequest({ action: 'balance' }) as MandovdBalanceResponse;
      res.json(balance);
    } catch (error: any) {
      console.error('Error fetching Mandovd balance:', error);
      if (error instanceof MandovdApiError) {
        if (error.status === 503) {
          return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم" });
        }
        if (error.status === 401) {
          return res.status(401).json({ error: "مفتاح API غير صالح - يرجى التواصل مع الدعم" });
        }
      }
      res.status(500).json({ error: "فشل في جلب الرصيد من API" });
    }
  });

  app.post("/api/mandovd/order", async (req, res) => {
    try {
      const { service, link, quantity } = req.body;
      
      if (!service || !link || !quantity) {
        return res.status(400).json({ error: "جميع الحقول مطلوبة" });
      }

      const result = await mandovdRequest({
        action: 'add',
        service: service.toString(),
        link,
        quantity: quantity.toString()
      }) as MandovdOrderResponse;

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      res.json(result);
    } catch (error: any) {
      console.error('Error creating Mandovd order:', error);
      if (error instanceof MandovdApiError) {
        if (error.status === 503) {
          return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم" });
        }
        if (error.status === 401) {
          return res.status(401).json({ error: "مفتاح API غير صالح - يرجى التواصل مع الدعم" });
        }
      }
      res.status(500).json({ error: "فشل في إنشاء الطلب" });
    }
  });

  app.get("/api/mandovd/status/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      
      const result = await mandovdRequest({
        action: 'status',
        order: orderId
      }) as MandovdStatusResponse;

      if (result.error) {
        return res.status(400).json({ error: result.error });
      }

      res.json(result);
    } catch (error: any) {
      console.error('Error fetching Mandovd order status:', error);
      if (error instanceof MandovdApiError) {
        if (error.status === 503) {
          return res.status(503).json({ error: "مفتاح API غير مضبوط - يرجى التواصل مع الدعم" });
        }
        if (error.status === 401) {
          return res.status(401).json({ error: "مفتاح API غير صالح - يرجى التواصل مع الدعم" });
        }
      }
      res.status(500).json({ error: "فشل في جلب حالة الطلب" });
    }
  });

  app.post("/api/mandovd/status/multiple", async (req, res) => {
    try {
      const { orders } = req.body;
      
      if (!orders || !Array.isArray(orders)) {
        return res.status(400).json({ error: "أرقام الطلبات مطلوبة" });
      }

      const result = await mandovdRequest({
        action: 'status',
        orders: orders.join(',')
      });

      res.json(result);
    } catch (error) {
      console.error('Error fetching multiple Mandovd order status:', error);
      res.status(500).json({ error: "فشل في جلب حالة الطلبات" });
    }
  });

  app.post("/api/mandovd/refill", async (req, res) => {
    try {
      const { order } = req.body;
      
      if (!order) {
        return res.status(400).json({ error: "رقم الطلب مطلوب" });
      }

      const result = await mandovdRequest({
        action: 'refill',
        order: order.toString()
      });

      res.json(result);
    } catch (error) {
      console.error('Error creating Mandovd refill:', error);
      res.status(500).json({ error: "فشل في إنشاء طلب إعادة التعبئة" });
    }
  });

  app.post("/api/mandovd/cancel", async (req, res) => {
    try {
      const { orders } = req.body;
      
      if (!orders) {
        return res.status(400).json({ error: "أرقام الطلبات مطلوبة" });
      }

      const result = await mandovdRequest({
        action: 'cancel',
        orders: Array.isArray(orders) ? orders.join(',') : orders.toString()
      });

      res.json(result);
    } catch (error) {
      console.error('Error cancelling Mandovd orders:', error);
      res.status(500).json({ error: "فشل في إلغاء الطلبات" });
    }
  });

  return httpServer;
}
