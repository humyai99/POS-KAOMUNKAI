import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { RoleChip } from './ui/role-chip';
import { ImageWithFallback } from './figma/ImageWithFallback';
import ProductDetailDrawer from './pos/ProductDetailDrawer';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Send, 
  CreditCard,
  Printer,
  QrCode,
  Banknote,
  Package
} from 'lucide-react';
import { Product, Category, UserRole } from '../types';

interface POSProps {
  onBack: () => void;
}

interface CartItem {
  sku: string;
  name: string;
  price: number;
  quantity: number;
  selectedOptions?: any;
  modifiers: any[];
}

export default function POS({ onBack }: POSProps) {
  // State for menu and cart management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QR' | null>(null);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);

  // Get order metadata from global state
  const orderMeta = window.App?.state?.pendingOrderMeta || {};
  
  // Get products from global state  
  const products: Product[] = window.App?.state?.products || [];
  const categories: Category[] = window.App?.state?.categories || [];

  // Get current user role
  useEffect(() => {
    const currentUser = window.App?.auth?.getCurrentUser?.();
    if (currentUser) {
      setCurrentUserRole(currentUser.role);
    }
  }, []);

  // Helper function to get category name
  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || '';
  };

  // Get unique categories for filter
  const getCategories = () => {
    const productCategories = categories.map(cat => ({
      id: cat.id,
      name: cat.name
    }));
    
    return productCategories;
  };

  // Filter products based on search and category
  const filteredProducts = products.filter(product => {
    if (product.status !== 'active') return false;
    
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate cart totals
  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = 0; // TODO: Implement discount logic
    const grand = subtotal - discount;
    
    return { subtotal, discount, grand };
  };

  const totals = calculateTotals();

  // Handle item click - open product detail if has options, otherwise add directly to cart
  const handleItemClick = (product: Product) => {
    if (product.optionGroupIds.length > 0) {
      // Open product detail drawer for products with options
      setSelectedProduct(product);
      setShowProductDetail(true);
    } else {
      // Add directly to cart for simple items
      addToCart({
        sku: product.sku,
        name: product.name,
        price: product.price,
        modifiers: []
      });
    }
  };

  // Add item to cart (called directly or from ProductDetailDrawer)
  const addToCart = (cartItem: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => 
        item.sku === cartItem.sku && 
        JSON.stringify(item.selectedOptions) === JSON.stringify(cartItem.selectedOptions)
      );
      
      if (existingItem) {
        // Increase quantity if identical item already exists
        return prevCart.map(item =>
          item === existingItem
            ? { ...item, quantity: item.quantity + (cartItem.quantity || 1) }
            : item
        );
      } else {
        // Add new item to cart
        return [...prevCart, {
          sku: cartItem.sku,
          name: cartItem.name,
          price: cartItem.price,
          quantity: cartItem.quantity || 1,
          selectedOptions: cartItem.selectedOptions,
          modifiers: cartItem.modifiers || []
        }];
      }
    });
  };

  // Handle add to cart from ProductDetailDrawer
  const handleAddToCart = (product: Product, selectedOptions: any, totalPrice: number) => {
    addToCart({
      sku: product.sku,
      name: product.name,
      price: totalPrice, // Use calculated total price including options
      selectedOptions,
      modifiers: []
    });
  };

  // Update item quantity in cart
  const updateQuantity = (sku: string, change: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.sku === sku) {
          const newQuantity = Math.max(0, item.quantity + change);
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  // Generate queue number (simple increment for demo)
  const generateQueueNo = (): string => {
    const existingOrders = window.App?.state?.orders || [];
    const nextNumber = existingOrders.length + 1;
    const letter = String.fromCharCode(65 + ((nextNumber - 1) % 26)); // A-Z cycling
    const number = String(((nextNumber - 1) % 999) + 1).padStart(3, '0');
    return `${letter}${number}`;
  };

  // Send order to kitchen (create order, tickets, and bill)
  const sendToKitchen = () => {
    if (cart.length === 0) return;

    const queueNo = generateQueueNo();
    const orderId = `ORD-${Date.now()}`;
    const now = Date.now();

    // Create order object with customerName
    const order = {
      id: orderId,
      queueNo,
      orderType: orderMeta.orderType,
      tableNo: orderMeta.tableNo,
      platform: orderMeta.platform,
      trackingNo: orderMeta.trackingNo,
      customerName: orderMeta.customerName,
      items: cart.map(item => ({
        sku: item.sku,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        modifiers: item.modifiers
      })),
      totals,
      status: 'OPEN',
      createdAt: now,
      updatedAt: now,
      updatedBy: 'POS'
    };

    // Create bill with customerName
    const bill = {
      id: `BILL-${orderId}`,
      orderId,
      tableNo: orderMeta.tableNo,
      customerName: orderMeta.customerName,
      status: 'UNPAID',
      payments: [],
      createdAt: now,
      updatedAt: now,
      amount: totals.grand
    };

    // Create KDS tickets based on items
    const tickets = [];
    
    // Group items by station (kitchen vs tea)
    const kitchenItems = [];
    const teaItems = [];
    
    cart.forEach(item => {
      // Simple logic to determine station based on item category or keywords
      if (item.name.includes('ชา') || item.name.includes('กาแฟ') || item.name.includes('น้ำ')) {
        teaItems.push({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity
        });
      } else {
        kitchenItems.push({
          sku: item.sku,
          name: item.name,  
          quantity: item.quantity
        });
      }
    });

    // Create kitchen ticket if there are kitchen items
    if (kitchenItems.length > 0) {
      tickets.push({
        id: `TKT-KITCHEN-${now}`,
        orderId,
        station: 'kitchen',
        status: 'NEW',
        orderType: orderMeta.orderType,
        tableNo: orderMeta.tableNo,
        customerName: orderMeta.customerName,
        queueNo,
        items: kitchenItems,
        slaMin: 15, // 15 minutes SLA for kitchen
        createdAt: now
      });
    }

    // Create tea ticket if there are tea items
    if (teaItems.length > 0) {
      tickets.push({
        id: `TKT-TEA-${now}`,
        orderId,
        station: 'tea',
        status: 'NEW',
        orderType: orderMeta.orderType,
        tableNo: orderMeta.tableNo,
        customerName: orderMeta.customerName,
        queueNo,
        items: teaItems,
        slaMin: 5, // 5 minutes SLA for tea
        createdAt: now
      });
    }

    // Save to global state
    if (window.App) {
      window.App.state.orders.push(order);
      window.App.state.bills.push(bill);
      
      // Initialize tickets array if it doesn't exist
      if (!window.App.state.tickets) {
        window.App.state.tickets = [];
      }
      
      // Add tickets to global state
      tickets.forEach(ticket => {
        window.App.state.tickets.push(ticket);
      });

      // Trigger KDS notifications
      if (window.App.events) {
        tickets.forEach(ticket => {
          window.App.events.emit('newTicket', {
            ticketId: ticket.id,
            station: ticket.station,
            queueNo: queueNo,
            timestamp: now
          });
        });
      }
    }

    // Clear cart and show success
    setCart([]);
    alert(`✅ ส่งเข้าครัวเรียบร้อย\\nคิว: ${queueNo}\\nTickets: ${tickets.length} ใบ`);
  };

  // Process payment
  const processPayment = () => {
    if (!paymentMethod || cart.length === 0) return;

    const orderId = `ORD-${Date.now()}`;
    const now = Date.now();

    // Set current order for receipt
    setCurrentOrder({
      id: orderId,
      queueNo: generateQueueNo(),
      ...orderMeta,
      items: cart,
      totals,
      payment: {
        method: paymentMethod,
        amount: totals.grand,
        paidAt: now,
        by: 'POS'
      },
      paidAt: now
    });

    setShowPaymentModal(false);
    setShowReceiptModal(true);
  };

  // Print receipt (open print dialog)
  const printReceipt = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Button 
              onClick={onBack}
              variant="outline" 
              size="sm"
              className="mr-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับ
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">จุดขาย (POS)</h1>
              <div className="flex items-center space-x-2 mt-1">
                {orderMeta.orderType === 'dine-in' && (
                  <Badge className="bg-blue-600 text-white rounded-full text-xs px-3 py-1">
                    ทานที่ร้าน • โต๊ะ {orderMeta.tableNo}
                  </Badge>
                )}
                {orderMeta.orderType === 'takeaway' && (
                  <Badge className="bg-[#761F1C] text-white rounded-full text-xs px-3 py-1">
                    ซื้อกลับ{orderMeta.customerName ? ` • ${orderMeta.customerName}` : ''}
                  </Badge>
                )}
                {orderMeta.orderType === 'delivery' && (
                  <Badge className="bg-green-600 text-white rounded-full text-xs px-3 py-1">
                    เดลิเวอรี่ • {orderMeta.platform} • {orderMeta.trackingNo}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          {/* Role chip and Cart summary */}
          <div className="flex items-center space-x-4">
            {currentUserRole && (
              <RoleChip role={currentUserRole} />
            )}
            <Badge variant="secondary" className="text-sm">
              <ShoppingCart className="w-4 h-4 mr-1" />
              {cart.reduce((sum, item) => sum + item.quantity, 0)} รายการ
            </Badge>
            <div className="text-right">
              <div className="text-lg font-bold text-red-900">
                ฿{totals.grand.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Menu section */}
        <div className="flex-1 p-4">
          {/* Search and filter bar */}
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                id="menuSearch"
                placeholder="ค้นหาเมนู..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                id="filterCategory"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">ทั้งหมด</option>
                {getCategories().map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Menu grid */}
          <div id="menuGrid" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleItemClick(product)}
              >
                <CardContent className="p-4">
                  {/* Product image */}
                  <div className="aspect-square mb-3 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                    {product.imageUrl ? (
                      <ImageWithFallback
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Package className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  
                  {/* Product details */}
                  <div className="text-center">
                    <h3 className="font-medium text-sm mb-1 truncate">{product.name}</h3>
                    <p className="text-xs text-gray-500 mb-2">{product.sku}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-red-900">
                        ฿{product.price.toFixed(2)}
                      </span>
                      <div className="flex flex-col items-end space-y-1">
                        <Badge variant="outline" className="text-xs">
                          {getCategoryName(product.categoryId)}
                        </Badge>
                        {product.optionGroupIds.length > 0 && (
                          <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                            มีตัวเลือก
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-12">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm || selectedCategory !== 'all' ? 'ไม่พบสินค้า' : 'ยังไม่มีสินค้า'}
                </h3>
                <p className="text-gray-600">
                  {searchTerm || selectedCategory !== 'all' 
                    ? 'ลองเปลี่ยนคำค้นหาหรือหมวดหมู่' 
                    : 'กรุณาไปที่ตั้งค่าระบบเพื่อเพิ่มสินค้า'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Cart sidebar */}
        <div className="w-80 bg-white border-l shadow-lg">
          <div className="p-4 border-b">
            <h2 className="text-lg font-bold text-gray-900">ตะกร้าสินค้า</h2>
          </div>

          {/* Cart items */}
          <div id="cartList" className="flex-1 overflow-y-auto p-4 space-y-3 max-h-96">
            {cart.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>ไม่มีสินค้าในตะกร้า</p>
              </div>
            ) : (
              cart.map((item, index) => (
                <div key={`${item.sku}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{item.name}</h4>
                    <p className="text-xs text-gray-500">฿{item.price.toFixed(2)} x {item.quantity}</p>
                    {item.selectedOptions && Object.keys(item.selectedOptions).length > 0 && (
                      <p className="text-xs text-blue-600">มีตัวเลือกเพิ่มเติม</p>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.sku, -1)}
                      className="w-8 h-8 p-0"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    
                    <span className="w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateQuantity(item.sku, 1)}
                      className="w-8 h-8 p-0"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart totals and actions */}
          <div className="border-t p-4 space-y-4">
            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>ราคารวม:</span>
                <span>฿{totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>ส่วนลด:</span>
                <span>-฿{totals.discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>รวมสุทธิ:</span>
                <span className="text-red-900">฿{totals.grand.toFixed(2)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <Button
                id="btnSendKitchen"
                onClick={sendToKitchen}
                disabled={cart.length === 0}
                className="w-full bg-orange-600 hover:bg-orange-700"
              >
                <Send className="w-4 h-4 mr-2" />
                ส่งเข้าครัว
              </Button>
              
              <Button
                id="btnPay"
                onClick={() => setShowPaymentModal(true)}
                disabled={cart.length === 0}
                className="w-full bg-red-900 hover:bg-red-800"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                ชำระเงิน
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ProductDetailDrawer */}
      <ProductDetailDrawer
        product={selectedProduct}
        isOpen={showProductDetail}
        onClose={() => {
          setShowProductDetail(false);
          setSelectedProduct(null);
        }}
        onAddToCart={handleAddToCart}
      />

      {/* Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>เลือกวิธีการชำระเงิน</DialogTitle>
            <DialogDescription>
              ยอดรวม: ฿{totals.grand.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant={paymentMethod === 'CASH' ? "default" : "outline"}
                onClick={() => setPaymentMethod('CASH')}
                className="h-20 flex-col"
              >
                <Banknote className="w-8 h-8 mb-2" />
                เงินสด
              </Button>
              
              <Button
                variant={paymentMethod === 'QR' ? "default" : "outline"}
                onClick={() => setPaymentMethod('QR')}
                className="h-20 flex-col"
              >
                <QrCode className="w-8 h-8 mb-2" />
                QR Code
              </Button>
            </div>
            
            <Button
              onClick={processPayment}
              disabled={!paymentMethod}
              className="w-full bg-red-900 hover:bg-red-800"
            >
              ยืนยันการชำระเงิน
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Receipt Modal */}
      <Dialog open={showReceiptModal} onOpenChange={setShowReceiptModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ใบเสร็จรับเงิน</DialogTitle>
          </DialogHeader>
          
          <div id="receiptContainer" className="receipt-58 space-y-3">
            {currentOrder && (
              <>
                <div className="text-center border-b pb-2">
                  <h3 className="font-bold">เสน่ห์ข้าวมันไก่</h3>
                  <p className="text-xs">คิว: {currentOrder.queueNo}</p>
                  <p className="text-xs">{new Date(currentOrder.paidAt).toLocaleString('th-TH')}</p>
                  {currentOrder.customerName && (
                    <p className="text-xs">ลูกค้า: {currentOrder.customerName}</p>
                  )}
                </div>
                
                <div className="space-y-1">
                  {currentOrder.items.map((item: CartItem, index: number) => (
                    <div key={index} className="flex justify-between text-xs">
                      <span>{item.name} x{item.quantity}</span>
                      <span>฿{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-2 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>รวม:</span>
                    <span>฿{currentOrder.totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ส่วนลด:</span>
                    <span>-฿{currentOrder.totals.discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>สุทธิ:</span>
                    <span>฿{currentOrder.totals.grand.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ชำระด้วย:</span>
                    <span>{currentOrder.payment.method === 'CASH' ? 'เงินสด' : 'QR Code'}</span>
                  </div>
                </div>
                
                <div className="text-center text-xs border-t pt-2">
                  <p>ขอบคุณที่ใช้บริการ</p>
                </div>
              </>
            )}
          </div>
          
          <Button
            id="btnPrint"
            onClick={printReceipt}
            className="w-full bg-red-900 hover:bg-red-800"
          >
            <Printer className="w-4 h-4 mr-2" />
            พิมพ์ใบเสร็จ
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}