// User roles for RBAC
export type UserRole = 'super-manager' | 'manager' | 'chef';

export interface UserSession {
  role: UserRole;
  pin: string;
  authenticatedAt: number;
}

// Global state interface for the POS system
export interface AppState {
  version: number;
  menus: MenuItem[];
  orders: Order[];
  tickets: Ticket[];
  bills: Bill[];
  kpis: any;
  pendingOrderMeta: any;
  categories: Category[];
  optionGroups: OptionGroup[];
  products: Product[];
  stockMovements: StockMovement[];
  currentUser?: UserSession;
  settings: {
    mode: 'LOCAL_ONLY' | 'CLOUD_SYNC';
    orgId?: string;
    storeId?: string;
  };
}

// MenuItem interface matching the data contract
export interface MenuItem {
  sku: string;
  name: string;
  price: number;
  category: 'rice' | 'tea' | 'water';
  station: 'kitchen' | 'tea';
  imageUrl?: string;
  imageAlt?: string;
  modifiers: any[];
}

// Category interface for Settings.Categories
export interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  subcategories: Subcategory[];
  createdAt: number;
  updatedAt: number;
}

export interface Subcategory {
  id: string;
  name: string;
  categoryId: string;
}

// Option interface for Settings.Options  
export interface OptionGroup {
  id: string;
  name: string; // เช่น ขนาด, ความหวาน, ท็อปปิ้ง
  type: 'single' | 'multi'; // Single-select หรือ Multi-select
  options: Option[];
  defaultOption?: string; // ID ของตัวเลือกเริ่มต้น
  createdAt: number;
  updatedAt: number;
}

export interface Option {
  id: string;
  name: string; // เช่น M, L, หวาน 100%, บุกบราวน์ชูการ์
  price: number; // ราคาเพิ่ม (อนุญาต 0.00)
  optionGroupId: string;
}

// Product interface for Settings.Products
export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  subcategoryId?: string;
  price: number; // ราขายเริ่มต้น
  cost: number; // ต้นทุน
  optionGroupIds: string[]; // กลุ่มตัวเลือกที่ผูกกับสินค้านี้
  stockTracking: boolean; // ติดตามสต็อกหรือไม่
  imageUrl?: string;
  status: 'active' | 'inactive';
  // Stock Management Fields
  stockQuantity: number; // จำนวนสต็อกปัจจุบัน
  minimumStock: number; // จำนวนสต็อกขั้นต่ำ
  unit: string; // หน่วยนับ (ชิ้น, แก้ว, จาน, ฯลฯ)
  createdAt: number;
  updatedAt: number;
  updatedBy: string;
}

// Order interface matching the data contract
export interface Order {
  id: string;
  queueNo: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  tableNo?: number;
  platform?: string;
  trackingNo?: string;
  customerName?: string; // For takeaway orders
  items: any[];
  totals: {
    sub: number;
    discount: number;
    grand: number;
  };
  status: 'OPEN' | 'PAID' | 'VOID';
  createdAt: number;
  updatedAt: number;
  updatedBy: string;
}

// Ticket interface for KDS
export interface Ticket {
  id: string;
  orderId: string;
  station: 'kitchen' | 'tea';
  status: 'NEW' | 'IN_PROGRESS' | 'READY' | 'CLOSED';
  orderType?: 'dine-in' | 'takeaway' | 'delivery';
  tableNo?: number;
  customerName?: string; // For takeaway orders
  queueNo?: string;
  items: any[];
  startedAt?: number;
  readyAt?: number;
  slaMin: number;
}

// Bill interface for payment tracking
export interface Bill {
  id: string;
  orderId: string;
  tableNo?: number;
  customerName?: string; // For takeaway orders
  status: 'UNPAID' | 'PAID' | 'VOID' | 'REFUND';
  payments: Array<{
    method: 'CASH' | 'QR';
    amount: number;
    paidAt: number;
    by: string;
  }>;
  createdAt: number;
  updatedAt: number;
}

// Stock Movement interface for tracking stock changes
export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT'; // เข้า, ออก, ปรับปรุง
  quantity: number;
  reason: string; // เหตุผล เช่น "ขาย", "เสีย", "ปรับสต็อก", "รับของ"
  referenceId?: string; // อ้างอิงถึง order, bill หรือ transaction อื่น
  note?: string;
  createdAt: number;
  createdBy: string;
}

// Global App namespace for the POS system
declare global {
  interface Window {
    App: {
      state: AppState;
      ui: {
        navigateTo: (page: string) => void;
      };
      auth: {
        login: (pin: string) => boolean;
        logout: () => void;
        isAuthed: () => boolean;
        requireRole: (role: string) => boolean;
        getCurrentUser: () => UserSession | undefined;
        hasAccess: (requiredRole: UserRole) => boolean;
      };
      pos: {
        init: () => void;
      };
      kds: {
        listenKitchen: () => void;
        listenTea: () => void;
      };
      reports: {
        computeKPIs: (range: any) => any;
      };
      stock: {
        updateStock: (productId: string, quantity: number, type: 'IN' | 'OUT' | 'ADJUSTMENT', reason: string, referenceId?: string, note?: string) => void;
        checkLowStock: () => Product[];
        getStockMovements: (productId?: string, limit?: number) => StockMovement[];
      };
      cloud: {
        enable: (config: { orgId: string; storeId: string }) => Promise<void>;
        disable: () => void;
        status: () => string;
      };
      queue: {
        enqueue: (action: any) => void;
        flush: () => void;
      };
      events: any;
    };
  }
}