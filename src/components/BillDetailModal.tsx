import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Separator } from './ui/separator';
import { Printer, Edit, Eye, Receipt, Clock, DollarSign } from 'lucide-react';
import { Bill } from '../types';

interface BillDetailModalProps {
  bill: Bill | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (bill: Bill) => void;
  onPrint?: (bill: Bill) => void;
}

export default function BillDetailModal({ 
  bill, 
  isOpen, 
  onClose, 
  onEdit,
  onPrint 
}: BillDetailModalProps) {
  if (!bill) return null;

  // Get order data
  const getOrderData = (orderId: string) => {
    const orders = window.App?.state?.orders || [];
    return orders.find(order => order.id === orderId);
  };

  const order = getOrderData(bill.orderId);

  // Calculate bill amount
  const calculateBillAmount = (bill: Bill): number => {
    return order?.totals?.grand || 0;
  };

  // Format date time
  const formatDateTime = (timestamp: number): string => {
    if (!timestamp || isNaN(timestamp)) {
      return 'ไม่ระบุเวลา';
    }
    return new Date(timestamp).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get bill status badge
  const getBillStatusBadge = (status: string) => {
    const statusConfig = {
      UNPAID: { variant: 'destructive' as const, label: 'ค้างชำระ', icon: Clock },
      PAID: { variant: 'default' as const, label: 'ชำระแล้ว', icon: DollarSign },
      VOID: { variant: 'secondary' as const, label: 'ยกเลิก', icon: Receipt },
      REFUND: { variant: 'outline' as const, label: 'คืนเงิน', icon: Receipt }
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    if (!config) return null;

    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className="gap-1">
        <IconComponent className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const amount = calculateBillAmount(bill);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            รายละเอียดบิล
          </DialogTitle>
          <DialogDescription>
            ข้อมูลบิล {bill.id} และออเดอร์ที่เกี่ยวข้อง
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Bill Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>ข้อมูลบิล</span>
                {getBillStatusBadge(bill.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Bill ID</label>
                  <p className="font-mono">{bill.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Order ID</label>
                  <p className="font-mono">{bill.orderId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">คิว</label>
                  <p className="font-medium">{order?.queueNo || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">โต๊ะ</label>
                  <p>{bill.tableNo ? `โต๊ะ ${bill.tableNo}` : 'ไม่มีโต๊ะ'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">ประเภทออเดอร์</label>
                  <p className="capitalize">{order?.orderType || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">จำนวนเงิน</label>
                  <p className="text-xl font-bold text-green-600">฿{(amount || 0).toFixed(2)}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">สร้างเมื่อ</label>
                  <p>{formatDateTime(bill.createdAt || 0)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">อัปเดตล่าสุด</label>
                  <p>{formatDateTime(bill.updatedAt || 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          {order && order.items && (
            <Card>
              <CardHeader>
                <CardTitle>รายการสินค้า</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(order.items || []).map((item: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{item.name || 'ไม่ระบุชื่อ'}</p>
                        <p className="text-sm text-gray-500">SKU: {item.sku || 'N/A'}</p>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <p className="text-xs text-blue-600">มีตัวเลือกเพิ่มเติม</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">x{item.quantity || 0}</p>
                        <p className="text-sm text-gray-600">฿{(item.price || 0).toFixed(2)}</p>
                        <p className="font-bold text-green-600">
                          ฿{((item.price || 0) * (item.quantity || 0)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Order Totals */}
                {order.totals && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>ราคารวม:</span>
                      <span>฿{(order.totals?.sub || order.totals?.subtotal || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ส่วนลด:</span>
                      <span>-฿{(order.totals?.discount || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>รวมสุทธิ:</span>
                      <span className="text-green-600">฿{(order.totals?.grand || 0).toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment History */}
          {bill.payments && bill.payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>ประวัติการชำระเงิน</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(bill.payments || []).map((payment, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-200">
                      <div>
                        <p className="font-medium">
                          {payment.method === 'CASH' ? 'เงินสด' : 
                           payment.method === 'QR' ? 'QR Code' : 
                           payment.method || 'ไม่ระบุ'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {payment.paidAt ? formatDateTime(payment.paidAt) : 'ไม่ระบุเวลา'}
                        </p>
                        <p className="text-xs text-gray-500">โดย: {payment.by || 'ไม่ระบุ'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          ฿{(payment.amount || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1"
          >
            ปิด
          </Button>
          
          {onEdit && (
            <Button
              onClick={() => {
                onClose();
                onEdit(bill);
              }}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              แก้ไข
            </Button>
          )}
          
          {onPrint && (
            <Button
              onClick={() => onPrint(bill)}
              className="flex items-center gap-2 bg-red-900 hover:bg-red-800"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ใบเสร็จ
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}