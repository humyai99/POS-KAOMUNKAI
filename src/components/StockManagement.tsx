import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Settings as SettingsIcon,
  Plus,
  Minus,
  Edit,
  Search,
  Filter,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Boxes
} from 'lucide-react';
import { Product, StockMovement } from '../types';
import { toast } from 'sonner@2.0.3';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface StockManagementProps {
  onBack: () => void;
}

export default function StockManagement({ onBack }: StockManagementProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustmentData, setAdjustmentData] = useState({
    type: 'IN' as 'IN' | 'OUT' | 'ADJUSTMENT',
    quantity: 0,
    reason: '',
    note: ''
  });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    if (window.App?.state) {
      const allProducts = window.App.state.products || [];
      setProducts(allProducts.filter(p => p.stockTracking));
      setStockMovements(window.App.stock?.getStockMovements() || []);
    }
  };

  const getLowStockProducts = () => {
    return products.filter(p => p.stockQuantity <= p.minimumStock);
  };

  const getStockStatusColor = (product: Product) => {
    if (product.stockQuantity === 0) return 'destructive';
    if (product.stockQuantity <= product.minimumStock) return 'secondary';
    return 'default';
  };

  const getStockStatusText = (product: Product) => {
    if (product.stockQuantity === 0) return 'หมดสต็อก';
    if (product.stockQuantity <= product.minimumStock) return 'สต็อกต่ำ';
    return 'สต็อกปกติ';
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesFilter = true;
    if (filterStatus === 'low') {
      matchesFilter = product.stockQuantity <= product.minimumStock;
    } else if (filterStatus === 'out') {
      matchesFilter = product.stockQuantity === 0;
    } else if (filterStatus === 'normal') {
      matchesFilter = product.stockQuantity > product.minimumStock;
    }
    
    return matchesSearch && matchesFilter;
  });

  const handleStockAdjustment = () => {
    if (!selectedProduct) return;
    
    if (adjustmentData.quantity <= 0) {
      toast.error('กรุณากรอกจำนวนที่ถูกต้อง');
      return;
    }
    
    if (!adjustmentData.reason.trim()) {
      toast.error('กรุณาระบุเหตุผล');
      return;
    }

    window.App.stock?.updateStock(
      selectedProduct.id,
      adjustmentData.quantity,
      adjustmentData.type,
      adjustmentData.reason,
      undefined,
      adjustmentData.note
    );

    loadData();
    setShowAdjustModal(false);
    setSelectedProduct(null);
    setAdjustmentData({
      type: 'IN',
      quantity: 0,
      reason: '',
      note: ''
    });

    const actionText = adjustmentData.type === 'IN' ? 'เพิ่ม' : 
                      adjustmentData.type === 'OUT' ? 'ลด' : 'ปรับปรุง';
    toast.success(`${actionText}สต็อกเรียบร้อย`);
  };

  const openAdjustModal = (product: Product) => {
    setSelectedProduct(product);
    setAdjustmentData({
      type: 'IN',
      quantity: 0,
      reason: '',
      note: ''
    });
    setShowAdjustModal(true);
  };

  const getProductMovements = (productId: string) => {
    return stockMovements.filter(m => m.productId === productId).slice(0, 5);
  };

  const formatMovementType = (type: string) => {
    switch (type) {
      case 'IN': return 'เข้า';
      case 'OUT': return 'ออก';
      case 'ADJUSTMENT': return 'ปรับ';
      default: return type;
    }
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'IN': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'OUT': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'ADJUSTMENT': return <SettingsIcon className="w-4 h-4 text-blue-600" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="mr-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <Boxes className="w-8 h-8 mr-3 text-red-900" />
                จัดการสต็อกสินค้า
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                ติดตามและจัดการสต็อกสินค้าแบบละเอียด
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{products.length}</div>
              <div className="text-sm text-gray-600">สินค้าทั้งหมด</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{getLowStockProducts().length}</div>
              <div className="text-sm text-gray-600">สต็อกต่ำ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">ภาพรวมสต็อก</TabsTrigger>
            <TabsTrigger value="movements">การเคลื่อนไหวสต็อก</TabsTrigger>
            <TabsTrigger value="alerts">การแจ้งเตือน</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Low Stock Alert */}
            {getLowStockProducts().length > 0 && (
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertTitle className="text-red-800">มีสินค้าสต็อกต่ำ!</AlertTitle>
                <AlertDescription className="text-red-700">
                  มีสินค้า {getLowStockProducts().length} รายการที่มีสต็อกต่ำกว่าที่กำหนด กรุณาตรวจสอบและเติมสต็อก
                </AlertDescription>
              </Alert>
            )}

            {/* Search and Filter */}
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="ค้นหาสินค้า หรือ SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="สถานะสต็อก" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกสถานะ</SelectItem>
                  <SelectItem value="normal">สต็อกปกติ</SelectItem>
                  <SelectItem value="low">สต็อกต่ำ</SelectItem>
                  <SelectItem value="out">หมดสต็อก</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      {/* Product Image */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {product.imageUrl ? (
                          <ImageWithFallback
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
                          <Badge variant={getStockStatusColor(product)}>
                            {getStockStatusText(product)}
                          </Badge>
                        </div>
                        
                        <div className="space-y-1 text-sm text-gray-600">
                          <div>SKU: {product.sku}</div>
                          <div className="flex items-center justify-between">
                            <span>สต็อกปัจจุบัน:</span>
                            <span className="font-medium">
                              {product.stockQuantity} {product.unit}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>สต็อกขั้นต่ำ:</span>
                            <span>{product.minimumStock} {product.unit}</span>
                          </div>
                        </div>

                        <div className="flex space-x-2 mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openAdjustModal(product)}
                            className="flex-1"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            จัดการ
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Recent Movements */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="text-xs text-gray-500 mb-2">การเคลื่อนไหวล่าสุด</div>
                      <div className="space-y-1">
                        {getProductMovements(product.id).slice(0, 3).map((movement) => (
                          <div key={movement.id} className="flex items-center justify-between text-xs">
                            <div className="flex items-center space-x-1">
                              {getMovementIcon(movement.type)}
                              <span>{formatMovementType(movement.type)}</span>
                              <span>{movement.quantity} {product.unit}</span>
                            </div>
                            <span className="text-gray-500">
                              {new Date(movement.createdAt).toLocaleDateString('th-TH')}
                            </span>
                          </div>
                        ))}
                        {getProductMovements(product.id).length === 0 && (
                          <div className="text-xs text-gray-400 text-center">ยังไม่มีการเคลื่อนไหว</div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm || filterStatus !== 'all' ? 'ไม่พบสินค้า' : 'ยังไม่มีสินค้าที่ติดตามสต็อก'}
                </h3>
                <p className="text-gray-600">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'ลองเปลี่ยนคำค้นหาหรือตัวกรอง' 
                    : 'ไปที่หน้าจัดการสินค้าเพื่อเปิดการติดตามสต็อก'}
                </p>
              </div>
            )}
          </TabsContent>

          {/* Movements Tab */}
          <TabsContent value="movements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>ประวัติการเคลื่อนไหวสต็อก</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stockMovements.slice(0, 20).map((movement) => {
                    const product = products.find(p => p.id === movement.productId);
                    return (
                      <div key={movement.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="flex-shrink-0">
                          {getMovementIcon(movement.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-medium">{product?.name || 'สินค้าที่ถูกลบ'}</h4>
                            <Badge variant="outline">
                              {formatMovementType(movement.type)} {movement.quantity} {product?.unit || 'หน่วย'}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <div>เหตุผล: {movement.reason}</div>
                            {movement.note && <div>หมายเหตุ: {movement.note}</div>}
                            <div className="flex items-center space-x-4 mt-1">
                              <span>โดย: {movement.createdBy}</span>
                              <span>{new Date(movement.createdAt).toLocaleString('th-TH')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {stockMovements.length === 0 && (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">ยังไม่มีการเคลื่อนไหวสต็อก</h3>
                      <p className="text-gray-600">การเคลื่อนไหวสต็อกจะแสดงที่นี่เมื่อมีการทำรายการ</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getLowStockProducts().map((product) => (
                <Alert key={product.id} className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertTitle className="text-red-800">{product.name}</AlertTitle>
                  <AlertDescription className="text-red-700">
                    <div className="space-y-1">
                      <div>สต็อกปัจจุบัน: {product.stockQuantity} {product.unit}</div>
                      <div>สต็อกขั้นต่ำ: {product.minimumStock} {product.unit}</div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => openAdjustModal(product)}
                        className="mt-2"
                      >
                        เติมสต็อก
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>

            {getLowStockProducts().length === 0 && (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 mx-auto text-green-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">ไม่มีแจ้งเตือนสต็อก</h3>
                <p className="text-gray-600">สต็อกสินค้าทั้งหมดอยู่ในระดับปกติ</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Stock Adjustment Modal */}
      <Dialog open={showAdjustModal} onOpenChange={setShowAdjustModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>จัดการสต็อก: {selectedProduct?.name}</DialogTitle>
            <DialogDescription>
              สต็อกปัจจุบัน: {selectedProduct?.stockQuantity} {selectedProduct?.unit}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="adjustmentType">ประเภทการปรับปรุง</Label>
              <Select 
                value={adjustmentData.type} 
                onValueChange={(value: 'IN' | 'OUT' | 'ADJUSTMENT') => 
                  setAdjustmentData(prev => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN">เพิ่มสต็อก (รับของ)</SelectItem>
                  <SelectItem value="OUT">ลดสต็อก (เสีย/สูญหาย)</SelectItem>
                  <SelectItem value="ADJUSTMENT">ปรับปรุงสต็อก</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantity">
                {adjustmentData.type === 'ADJUSTMENT' ? 'จำนวนสต็อกใหม่' : 'จำนวน'}
              </Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={adjustmentData.quantity}
                onChange={(e) => setAdjustmentData(prev => ({ 
                  ...prev, 
                  quantity: parseInt(e.target.value) || 0 
                }))}
                placeholder={`จำนวน${selectedProduct?.unit ? ` (${selectedProduct.unit})` : ''}`}
              />
            </div>

            <div>
              <Label htmlFor="reason">เหตุผล *</Label>
              <Input
                id="reason"
                value={adjustmentData.reason}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="เช่น รับของใหม่, สินค้าเสีย, ตรวจนับ"
              />
            </div>

            <div>
              <Label htmlFor="note">หมายเหตุ</Label>
              <Input
                id="note"
                value={adjustmentData.note}
                onChange={(e) => setAdjustmentData(prev => ({ ...prev, note: e.target.value }))}
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
              />
            </div>
          </div>
          
          <div className="flex space-x-2 mt-6">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowAdjustModal(false)}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleStockAdjustment}
              className="flex-1 bg-red-900 hover:bg-red-800"
            >
              บันทึก
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}