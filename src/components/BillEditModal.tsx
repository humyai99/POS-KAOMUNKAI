import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { Edit, Save, X, Plus, Minus, Trash2 } from 'lucide-react';
import { Bill } from '../types';

interface BillEditModalProps {
  bill: Bill | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedBill: Bill, updatedOrder: any) => void;
}

export default function BillEditModal({ 
  bill, 
  isOpen, 
  onClose, 
  onSave 
}: BillEditModalProps) {
  const [editedOrder, setEditedOrder] = useState<any>(null);
  const [loading, setSaving] = useState(false);

  useEffect(() => {
    if (bill && isOpen) {
      // Get order data
      const orders = window.App?.state?.orders || [];
      const originalOrder = orders.find(order => order.id === bill.orderId);
      if (originalOrder) {
        // Deep clone to prevent mutations
        setEditedOrder(JSON.parse(JSON.stringify(originalOrder)));
      }
    }
  }, [bill, isOpen]);

  if (!bill || !editedOrder) return null;

  // Calculate totals
  const calculateTotals = (items: any[]) => {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = 0; // Keep existing discount for now
    const grand = subtotal - discount;
    
    return {
      subtotal,
      discount,
      grand
    };
  };

  // Update item quantity
  const updateItemQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    const updatedItems = [...editedOrder.items];
    updatedItems[index].quantity = newQuantity;
    
    const newTotals = calculateTotals(updatedItems);
    setEditedOrder({
      ...editedOrder,
      items: updatedItems,
      totals: newTotals
    });
  };

  // Update item price
  const updateItemPrice = (index: number, newPrice: number) => {
    if (newPrice < 0) return;
    
    const updatedItems = [...editedOrder.items];
    updatedItems[index].price = newPrice;
    
    const newTotals = calculateTotals(updatedItems);
    setEditedOrder({
      ...editedOrder,
      items: updatedItems,
      totals: newTotals
    });
  };

  // Remove item
  const removeItem = (index: number) => {
    const updatedItems = editedOrder.items.filter((_: any, i: number) => i !== index);
    
    if (updatedItems.length === 0) {
      toast.error('ไม่สามารถลบรายการทั้งหมดได้');
      return;
    }
    
    const newTotals = calculateTotals(updatedItems);
    setEditedOrder({
      ...editedOrder,
      items: updatedItems,
      totals: newTotals
    });
  };

  // Add new item (from available menus)
  const addNewItem = () => {
    const menus = window.App?.state?.menus || [];
    if (menus.length === 0) {
      toast.error('ไม่พบรายการเมนู');
      return;
    }

    // For simplicity, add the first menu item
    const firstMenu = menus[0];
    const newItem = {
      sku: firstMenu.sku,
      name: firstMenu.name,
      price: firstMenu.price,
      quantity: 1,
      modifiers: []
    };

    const updatedItems = [...editedOrder.items, newItem];
    const newTotals = calculateTotals(updatedItems);
    
    setEditedOrder({
      ...editedOrder,
      items: updatedItems,
      totals: newTotals
    });
  };

  // Save changes
  const handleSave = async () => {
    try {
      setSaving(true);

      // Validate
      if (!editedOrder.items || editedOrder.items.length === 0) {
        toast.error('ต้องมีรายการสินค้าอย่างน้อย 1 รายการ');
        return;
      }

      // Update the order in global state
      const appState = window.App?.state;
      if (appState) {
        const orderIndex = appState.orders.findIndex(o => o.id === editedOrder.id);
        if (orderIndex !== -1) {
          appState.orders[orderIndex] = {
            ...editedOrder,
            updatedAt: Date.now(),
            updatedBy: 'Manager' // Or current user
          };
          
          // Update bill amount if needed
          const updatedBill = {
            ...bill,
            updatedAt: Date.now()
          };

          // Call the callback
          onSave(updatedBill, editedOrder);
          
          toast.success('แก้ไขใบเสร็จสำเร็จ');
          onClose();
        }
      }
    } catch (error) {
      console.error('Error saving bill:', error);
      toast.error('เกิดข้อผิดพลาดในการแก้ไข');
    } finally {
      setSaving(false);
    }
  };

  // Format date time
  const formatDateTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            แก้ไขใบเสร็จ
          </DialogTitle>
          <DialogDescription>
            แก้ไขรายการสินค้าในบิล {bill.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Bill Info */}
          <Card>
            <CardHeader>
              <CardTitle>ข้อมูลบิล</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <label className="font-medium text-gray-600">Bill ID</label>
                  <p className="font-mono">{bill.id}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-600">คิว</label>
                  <p className="font-medium">{editedOrder.queueNo}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-600">โต๊ะ</label>
                  <p>{bill.tableNo ? `โต๊ะ ${bill.tableNo}` : 'ไม่มีโต๊ะ'}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-600">สร้างเมื่อ</label>
                  <p>{formatDateTime(bill.createdAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Editable Items */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>รายการสินค้า</CardTitle>
                <Button
                  onClick={addNewItem}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  เพิ่มรายการ
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {editedOrder.items.map((item: any, index: number) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <label className="text-sm font-medium">ราคา:</label>
                            <Input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateItemPrice(index, parseFloat(e.target.value) || 0)}
                              className="w-20"
                              min="0"
                              step="0.01"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => updateItemQuantity(index, item.quantity - 1)}
                              variant="outline"
                              size="sm"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItemQuantity(index, parseInt(e.target.value) || 1)}
                              className="w-16 text-center"
                              min="1"
                            />
                            
                            <Button
                              onClick={() => updateItemQuantity(index, item.quantity + 1)}
                              variant="outline"
                              size="sm"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>

                          <div className="text-right min-w-[100px]">
                            <p className="font-bold text-green-600">
                              ฿{(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>

                          <Button
                            onClick={() => removeItem(index)}
                            variant="destructive"
                            size="sm"
                            disabled={editedOrder.items.length <= 1}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Updated Totals */}
              <div className="space-y-2 bg-white p-4 rounded-lg border">
                <div className="flex justify-between">
                  <span>ราคารวม:</span>
                  <span>฿{editedOrder.totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ส่วนลด:</span>
                  <span>-฿{editedOrder.totals.discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>รวมสุทธิ:</span>
                  <span className="text-green-600">฿{editedOrder.totals.grand.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1"
            disabled={loading}
          >
            <X className="w-4 h-4 mr-2" />
            ยกเลิก
          </Button>
          
          <Button
            onClick={handleSave}
            className="flex-1 bg-green-600 hover:bg-green-700"
            disabled={loading}
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}