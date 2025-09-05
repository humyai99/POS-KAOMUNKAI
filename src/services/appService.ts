import { AppState } from '../types';
import { seedMenus } from '../constants/seedData';

import { UserRole, UserSession } from '../types';

// PIN to Role mapping
const PIN_ROLE_MAP: Record<string, UserRole> = {
  '552499': 'super-manager',
  '1234': 'manager', 
  '0000': 'chef'
};

export const initializeGlobalApp = (
  setCurrentPage: (page: string) => void,
  setIsAuthenticated: (auth: boolean) => void,
  setShowRoleSelection: (show: boolean) => void,
  isAuthenticated: boolean
) => {
  // Initialize global App state with default values
  // Initialize sample categories
  const sampleCategories = [
    {
      id: 'cat_rice',
      name: 'ข้าว',
      color: '#F59E0B',
      icon: '',
      subcategories: [
        { id: 'sub_rice_fried', name: 'ข้าวผัด', categoryId: 'cat_rice' },
        { id: 'sub_rice_curry', name: 'ข้าวแกง', categoryId: 'cat_rice' }
      ],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    },
    {
      id: 'cat_water',
      name: 'น้ำ',
      color: '#3B82F6',
      icon: '',
      subcategories: [
        { id: 'sub_water_soda', name: 'โซดา', categoryId: 'cat_water' },
        { id: 'sub_water_juice', name: 'น้ำผลไม้', categoryId: 'cat_water' },
        { id: 'sub_water_coffee', name: 'กาแฟ', categoryId: 'cat_water' }
      ],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    },
    {
      id: 'cat_tea',
      name: 'ชา',
      color: '#10B981',
      icon: '',
      subcategories: [
        { id: 'sub_tea_thai', name: 'ชาไทย', categoryId: 'cat_tea' },
        { id: 'sub_tea_green', name: 'ชาเขียว', categoryId: 'cat_tea' },
        { id: 'sub_tea_milk', name: 'ชานม', categoryId: 'cat_tea' }
      ],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    }
  ];

  // Initialize sample option groups
  const sampleOptionGroups = [
    {
      id: 'opt_group_size',
      name: 'ขนาด',
      type: 'single' as const,
      options: [
        { id: 'opt_size_m', name: 'M', price: 0, optionGroupId: 'opt_group_size' },
        { id: 'opt_size_l', name: 'L', price: 10, optionGroupId: 'opt_group_size' }
      ],
      defaultOption: 'opt_size_m',
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    },
    {
      id: 'opt_group_sweetness',
      name: 'ความหวาน',
      type: 'single' as const,
      options: [
        { id: 'opt_sweet_125', name: '125%', price: 0, optionGroupId: 'opt_group_sweetness' },
        { id: 'opt_sweet_100', name: '100%', price: 0, optionGroupId: 'opt_group_sweetness' },
        { id: 'opt_sweet_50', name: '50%', price: 0, optionGroupId: 'opt_group_sweetness' },
        { id: 'opt_sweet_25', name: '25%', price: 0, optionGroupId: 'opt_group_sweetness' },
        { id: 'opt_sweet_0', name: '0%', price: 0, optionGroupId: 'opt_group_sweetness' }
      ],
      defaultOption: 'opt_sweet_100',
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    },
    {
      id: 'opt_group_topping',
      name: 'ท็อปปิ้ง',
      type: 'multi' as const,
      options: [
        { id: 'opt_top_jelly_brown', name: 'บุกบราวน์ชูการ์', price: 10, optionGroupId: 'opt_group_topping' },
        { id: 'opt_top_jelly_premium', name: 'บุกพรีเมียม', price: 12, optionGroupId: 'opt_group_topping' },
        { id: 'opt_top_pearl', name: 'นมไข่มุก', price: 12, optionGroupId: 'opt_group_topping' },
        { id: 'opt_top_cheese', name: 'ครีมชีส 🧀', price: 20, optionGroupId: 'opt_group_topping' },
        { id: 'opt_top_whip', name: 'วิปครีม 🍦', price: 20, optionGroupId: 'opt_group_topping' },
        { id: 'opt_top_blend', name: 'ปั่น', price: 10, optionGroupId: 'opt_group_topping' }
      ],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000
    }
  ];

  // Initialize sample products with stock data
  const sampleProducts = [
    {
      id: 'prod_coffee_classic',
      sku: 'C001',
      name: 'กาแฟโบราณ',
      categoryId: 'cat_water',
      subcategoryId: 'sub_water_coffee',
      price: 40,
      cost: 18,
      optionGroupIds: ['opt_group_size', 'opt_group_sweetness', 'opt_group_topping'],
      stockTracking: true,
      stockQuantity: 50,
      minimumStock: 10,
      unit: 'แก้ว',
      imageUrl: '/placeholder-coffee.jpg',
      status: 'active' as const,
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000,
      updatedBy: 'System'
    },
    {
      id: 'prod_thai_tea',
      sku: 'T001',
      name: 'ชาไทยโบราณ',
      categoryId: 'cat_tea',
      subcategoryId: 'sub_tea_thai',
      price: 35,
      cost: 15,
      optionGroupIds: ['opt_group_size', 'opt_group_sweetness'],
      stockTracking: true,
      stockQuantity: 25,
      minimumStock: 15,
      unit: 'แก้ว',
      imageUrl: '/placeholder-tea.jpg',
      status: 'active' as const,
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000,
      updatedBy: 'System'
    },
    {
      id: 'prod_fried_rice',
      sku: 'R001',
      name: 'ข้าวผัดไก่',
      categoryId: 'cat_rice',
      subcategoryId: 'sub_rice_fried',
      price: 45,
      cost: 20,
      optionGroupIds: [],
      stockTracking: true,
      stockQuantity: 8,
      minimumStock: 5,
      unit: 'จาน',
      imageUrl: '/placeholder-food.jpg',
      status: 'active' as const,
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000,
      updatedBy: 'System'
    }
  ];

  // Initialize sample bills for demonstration
  const sampleBills = [
    {
      id: 'BILL001',
      orderId: 'ORD001',
      tableNo: 5,
      status: 'UNPAID' as const,
      payments: [],
      createdAt: Date.now() - 3600000, // 1 ชั่วโมงที่แล้ว
      updatedAt: Date.now() - 3600000
    },
    {
      id: 'BILL002',
      orderId: 'ORD002',
      tableNo: 3,
      status: 'PAID' as const,
      payments: [
        {
          method: 'CASH' as const,
          amount: 185,
          paidAt: Date.now() - 1800000, // 30 นาทีที่แล้ว
          by: 'Cashier01'
        }
      ],
      createdAt: Date.now() - 7200000, // 2 ชั่วโมงที่แล้ว
      updatedAt: Date.now() - 1800000
    },
    {
      id: 'BILL003',
      orderId: 'ORD003',
      tableNo: 7,
      status: 'UNPAID' as const,
      payments: [],
      createdAt: Date.now() - 5400000, // 1.5 ชั่วโมงที่แล้ว
      updatedAt: Date.now() - 5400000
    }
  ];

  // Initialize sample orders matching the bills
  const sampleOrders = [
    {
      id: 'ORD001',
      queueNo: 'A001',
      orderType: 'dine-in' as const,
      tableNo: 5,
      items: [
        { sku: 'A001', name: 'ข้าวผัดไก่', price: 45, quantity: 2 },
        { sku: 'A003', name: 'ชาไทย', price: 25, quantity: 1 }
      ],
      totals: {
        sub: 115,
        discount: 0,
        grand: 115
      },
      status: 'OPEN' as const,
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 3600000,
      updatedBy: 'POS01'
    },
    {
      id: 'ORD002',
      queueNo: 'A002',
      orderType: 'takeaway' as const,
      customerName: 'คุณสมชาย',
      items: [
        { sku: 'A002', name: 'ข้าวผัดหมู', price: 40, quantity: 3 },
        { sku: 'W001', name: 'น้ำเปล่า', price: 10, quantity: 2 },
        { sku: 'A004', name: 'ชาเขียว', price: 20, quantity: 2 }
      ],
      totals: {
        sub: 185,
        discount: 0,
        grand: 185
      },
      status: 'PAID' as const,
      createdAt: Date.now() - 7200000,
      updatedAt: Date.now() - 1800000,
      updatedBy: 'POS01'
    },
    {
      id: 'ORD003',
      queueNo: 'A003',
      orderType: 'dine-in' as const,
      tableNo: 7,
      items: [
        { sku: 'A001', name: 'ข้าวผัดไก่', price: 45, quantity: 1 },
        { sku: 'A003', name: 'ชาไทย', price: 25, quantity: 2 },
        { sku: 'W002', name: 'น้ำอัดลม', price: 15, quantity: 1 }
      ],
      totals: {
        sub: 110,
        discount: 0,
        grand: 110
      },
      status: 'OPEN' as const,
      createdAt: Date.now() - 5400000,
      updatedAt: Date.now() - 5400000,
      updatedBy: 'POS01'
    }
  ];

  window.App = {
    state: {
      version: 1,
      menus: seedMenus,
      orders: sampleOrders,
      tickets: [],
      bills: sampleBills,
      categories: sampleCategories,
      optionGroups: sampleOptionGroups,
      products: sampleProducts,
      stockMovements: [],
      kpis: {},
      pendingOrderMeta: {},
      settings: {
        mode: 'LOCAL_ONLY'
      }
    } as AppState,
    ui: {
      // Navigation function to switch between pages
      navigateTo: (page: string) => {
        console.log('Navigating to:', page);
        setCurrentPage(page);
      }
    },
    auth: {
      // PIN authentication with role mapping
      login: (pin: string) => {
        const role = PIN_ROLE_MAP[pin];
        if (role) {
          const userSession: UserSession = {
            role,
            pin,
            authenticatedAt: Date.now()
          };
          
          window.App.state.currentUser = userSession;
          setIsAuthenticated(true);
          setShowRoleSelection(true);
          return true;
        }
        return false;
      },
      logout: () => {
        window.App.state.currentUser = undefined;
        setIsAuthenticated(false);
        setShowRoleSelection(false);
        setCurrentPage('login');
      },
      isAuthed: () => isAuthenticated,
      requireRole: (role: string) => isAuthenticated,
      getCurrentUser: () => window.App.state.currentUser,
      hasAccess: (requiredRole: UserRole) => {
        const currentUser = window.App.state.currentUser;
        if (!currentUser) return false;
        
        // Role hierarchy: super-manager > manager > chef
        const roleHierarchy: Record<UserRole, number> = {
          'super-manager': 3,
          'manager': 2, 
          'chef': 1
        };
        
        const currentLevel = roleHierarchy[currentUser.role] || 0;
        const requiredLevel = roleHierarchy[requiredRole] || 0;
        
        return currentLevel >= requiredLevel;
      }
    },
    pos: {
      init: () => {
        console.log('POS initialized');
      }
    },
    kds: {
      listenKitchen: () => {
        console.log('KDS Kitchen listening');
      },
      listenTea: () => {
        console.log('KDS Tea listening');
      }
    },
    reports: {
      computeKPIs: (range: any) => {
        return {
          dailySales: 1250.50,
          topItems: ['ข้าวผัดไก่', 'ชาไทย'],
          avgCookTime: 8.5,
          slaBreach: 12
        };
      }
    },
    stock: {
      updateStock: (productId: string, quantity: number, type: 'IN' | 'OUT' | 'ADJUSTMENT', reason: string, referenceId?: string, note?: string) => {
        const product = window.App.state.products.find(p => p.id === productId);
        if (!product || !product.stockTracking) return;
        
        // Update product stock
        if (type === 'IN') {
          product.stockQuantity += Math.abs(quantity);
        } else if (type === 'OUT') {
          product.stockQuantity = Math.max(0, product.stockQuantity - Math.abs(quantity));
        } else if (type === 'ADJUSTMENT') {
          product.stockQuantity = Math.max(0, quantity);
        }
        
        // Create stock movement record
        const movement = {
          id: `stock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          productId,
          type,
          quantity: Math.abs(quantity),
          reason,
          referenceId,
          note,
          createdAt: Date.now(),
          createdBy: 'System'
        };
        
        window.App.state.stockMovements.push(movement);
        
        // Trigger events for stock alerts
        if (product.stockQuantity <= product.minimumStock) {
          window.App.events.emit('stock:low', { product, currentStock: product.stockQuantity });
        }
      },
      checkLowStock: () => {
        return window.App.state.products.filter(p => 
          p.stockTracking && p.stockQuantity <= p.minimumStock
        );
      },
      getStockMovements: (productId?: string, limit = 50) => {
        let movements = window.App.state.stockMovements;
        if (productId) {
          movements = movements.filter(m => m.productId === productId);
        }
        return movements
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, limit);
      }
    },
    cloud: {
      enable: async (config: { orgId: string; storeId: string }) => {
        window.App.state.settings.mode = 'CLOUD_SYNC';
        window.App.state.settings.orgId = config.orgId;
        window.App.state.settings.storeId = config.storeId;
        // Save to localStorage for persistence
        localStorage.setItem('posSettings', JSON.stringify(window.App.state.settings));
      },
      disable: () => {
        window.App.state.settings.mode = 'LOCAL_ONLY';
        delete window.App.state.settings.orgId;
        delete window.App.state.settings.storeId;
        localStorage.setItem('posSettings', JSON.stringify(window.App.state.settings));
      },
      status: () => {
        return window.App.state.settings.mode;
      }
    },
    queue: {
      enqueue: (action: any) => {
        console.log('Queued action:', action);
      },
      flush: () => {
        console.log('Flushing queue');
      }
    },
    events: {
      // Simple pub/sub for internal communication
      listeners: new Map(),
      on: (event: string, callback: Function) => {
        if (!window.App.events.listeners.has(event)) {
          window.App.events.listeners.set(event, []);
        }
        window.App.events.listeners.get(event).push(callback);
      },
      emit: (event: string, data: any) => {
        const callbacks = window.App.events.listeners.get(event) || [];
        callbacks.forEach((callback: Function) => callback(data));
      }
    }
  };

  // Load saved settings from localStorage
  const savedSettings = localStorage.getItem('posSettings');
  if (savedSettings) {
    try {
      const settings = JSON.parse(savedSettings);
      window.App.state.settings = { ...window.App.state.settings, ...settings };
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }
};

// Export JSON data for backup
export const handleExportJSON = () => {
  const dataStr = JSON.stringify(window.App.state, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pos-data-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

// Import JSON data from file
export const handleImportJSON = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          window.App.state = { ...window.App.state, ...data };
          alert('ข้อมูลถูกโหลดเรียบร้อยแล้ว');
        } catch (error) {
          alert('ไฟล์ไม่ถู��ต้อง');
        }
      };
      reader.readAsText(file);
    }
  };
  input.click();
};