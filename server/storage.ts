import {
  users, orders, fundRequests, tickets, messages, announcements,
  type User, type Order, type FundRequest, type Ticket, type Message, type Announcement,
  type InsertUser, type InsertOrder, type InsertFundRequest, type InsertTicket, type InsertMessage, type InsertAnnouncement
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getAllUsers(): Promise<User[]>;
  getUserById(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(id: number, balance: number): Promise<void>;
  banUser(id: number): Promise<void>;
  unbanUser(id: number): Promise<void>;

  // Orders
  getAllOrders(): Promise<Order[]>;
  getOrdersByUser(userId: number): Promise<Order[]>;
  getOrderById(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<void>;
  updateOrderExternalId(id: number, externalOrderId: string): Promise<void>;
  updateOrderFromApi(id: number, status: string, startCount?: string, remains?: string): Promise<void>;

  // Fund Requests
  getAllFundRequests(): Promise<FundRequest[]>;
  getFundRequestsByUser(userId: number): Promise<FundRequest[]>;
  getFundRequestById(id: number): Promise<FundRequest | undefined>;
  createFundRequest(request: InsertFundRequest): Promise<FundRequest>;
  updateFundRequestStatus(id: number, status: string): Promise<void>;

  // Tickets
  getAllTickets(): Promise<Ticket[]>;
  getTicketsByUser(userId: number): Promise<Ticket[]>;
  getTicketById(id: number): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicketStatus(id: number, status: string): Promise<void>;
  markTicketRead(id: number, isAdmin: boolean): Promise<void>;

  // Messages
  getMessagesByTicket(ticketId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Announcements
  getActiveAnnouncement(): Promise<Announcement | undefined>;
  setAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  toggleAnnouncement(id: number, active: boolean): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserBalance(id: number, balance: number): Promise<void> {
    await db.update(users).set({ balance }).where(eq(users.id, id));
  }

  async banUser(id: number): Promise<void> {
    await db.update(users).set({ isBanned: true }).where(eq(users.id, id));
  }

  async unbanUser(id: number): Promise<void> {
    await db.update(users).set({ isBanned: false }).where(eq(users.id, id));
  }

  // Orders
  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrdersByUser(userId: number): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<void> {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
  }

  async getOrderById(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async updateOrderExternalId(id: number, externalOrderId: string): Promise<void> {
    await db.update(orders).set({ externalOrderId }).where(eq(orders.id, id));
  }

  async updateOrderFromApi(id: number, status: string, startCount?: string, remains?: string): Promise<void> {
    await db.update(orders).set({ status, startCount, remains }).where(eq(orders.id, id));
  }

  // Fund Requests
  async getAllFundRequests(): Promise<FundRequest[]> {
    return await db.select().from(fundRequests).orderBy(desc(fundRequests.createdAt));
  }

  async getFundRequestsByUser(userId: number): Promise<FundRequest[]> {
    const requests = await this.getAllFundRequests();
    return requests.filter(r => r.userId === userId);
  }

  async getFundRequestById(id: number): Promise<FundRequest | undefined> {
    const requests = await this.getAllFundRequests();
    return requests.find(r => r.id === id);
  }

  async createFundRequest(insertRequest: InsertFundRequest): Promise<FundRequest> {
    const [request] = await db.insert(fundRequests).values(insertRequest).returning();
    return request;
  }

  async updateFundRequestStatus(id: number, status: string): Promise<void> {
    await db.update(fundRequests).set({ status }).where(eq(fundRequests.id, id));
  }

  // Tickets
  async getAllTickets(): Promise<Ticket[]> {
    return await db.select().from(tickets).orderBy(desc(tickets.lastUpdated));
  }

  async getTicketsByUser(userId: number): Promise<Ticket[]> {
    return await db.select().from(tickets).where(eq(tickets.userId, userId)).orderBy(desc(tickets.lastUpdated));
  }

  async getTicketById(id: number): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket || undefined;
  }

  async createTicket(insertTicket: InsertTicket): Promise<Ticket> {
    const [ticket] = await db.insert(tickets).values(insertTicket).returning();
    return ticket;
  }

  async updateTicketStatus(id: number, status: string): Promise<void> {
    await db.update(tickets).set({ status, lastUpdated: new Date() }).where(eq(tickets.id, id));
  }

  async markTicketRead(id: number, isAdmin: boolean): Promise<void> {
    if (isAdmin) {
      await db.update(tickets).set({ unreadAdmin: false }).where(eq(tickets.id, id));
    } else {
      await db.update(tickets).set({ unreadUser: false }).where(eq(tickets.id, id));
    }
  }

  // Messages
  async getMessagesByTicket(ticketId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.ticketId, ticketId)).orderBy(messages.timestamp);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    await db.update(tickets).set({
      lastUpdated: new Date(),
      unreadAdmin: insertMessage.sender === 'user',
      unreadUser: insertMessage.sender === 'admin',
      status: insertMessage.sender === 'admin' ? 'answered' : 'open'
    }).where(eq(tickets.id, insertMessage.ticketId));
    return message;
  }

  // Announcements
  async getActiveAnnouncement(): Promise<Announcement | undefined> {
    const [announcement] = await db.select().from(announcements).where(eq(announcements.active, true)).limit(1);
    return announcement || undefined;
  }

  async setAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    await db.update(announcements).set({ active: false });
    const [announcement] = await db.insert(announcements).values(insertAnnouncement).returning();
    return announcement;
  }

  async toggleAnnouncement(id: number, active: boolean): Promise<void> {
    await db.update(announcements).set({ active, updatedAt: new Date() }).where(eq(announcements.id, id));
  }
}

export const storage = new DatabaseStorage();