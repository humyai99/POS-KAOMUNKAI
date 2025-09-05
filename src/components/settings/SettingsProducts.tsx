import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Checkbox } from '../ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Plus,
  Search,
  Package,
  Edit,
  Trash2,
  DollarSign,
  Filter,
  Settings as SettingsIcon
} from 'lucide-react';
import { Product, Category, OptionGroup } from '../../types';
import { toast } from 'sonner@2.0.3';

export default function SettingsProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [optionGroups, setOptionGroups] = useState<OptionGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    subcategoryId: '',
    price: 0,
    cost: 0,
    sku: '',
    stockTracking: false,
    stockQuantity: 0,
    minimumStock: 0,
    unit: 'ชิ้น',
    optionGroupIds: [] as string[],
    imageUrl: '',
    status: 'active' as 'active' | 'inactive'
  });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    if (window.App?.state) {
      setProducts(window.App.state.products || []);
      setCategories(window.App.state.categories || []);
      setOptionGroups(window.App.state.optionGroups || []);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.categoryId === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setFormData({
      name: '',
      categoryId: '',
      subcategoryId: '',
      price: 0,
      cost: 0,
      sku: '',
      stockTracking: false,
      stockQuantity: 0,
      minimumStock: 0,
      unit: 'ชิ้น',
      optionGroupIds: [],
      imageUrl: '',
      status: 'active'
    });
  };

  const generateSKU = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 3).toUpperCase();
    return `P${timestamp}${random}`;
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('กรุณากรอกชื่อสินค้า');
      return;
    }
    if (!formData.categoryId) {
      toast.error('กรุณาเลือกหมวดหมู่');
      return;
    }
    if (formData.price <= 0) {
      toast.error('กรุณากรอกราคาขายที่ถูกต้อง');
      return;
    }

    // Generate SKU if empty
    const sku = formData.sku.trim() || generateSKU();

    // Check for duplicate SKU
    const existingProduct = products.find(p => 
      p.sku === sku && p.id !== selectedProduct?.id
    );
    if (existingProduct) {
      toast.error('SKU นี้มีอยู่แล้ว กรุณาใช้ SKU อื่น');
      return;
    }

    const newProduct: Product = {
      id: selectedProduct?.id || `prod_${Date.now()}`,
      sku,
      name: formData.name.trim(),
      categoryId: formData.categoryId,
      subcategoryId: formData.subcategoryId || undefined,
      price: formData.price,
      cost: formData.cost,
      optionGroupIds: formData.optionGroupIds,
      stockTracking: formData.stockTracking,
      stockQuantity: formData.stockQuantity,
      minimumStock: formData.minimumStock,
      unit: formData.unit,
      imageUrl: formData.imageUrl || undefined,
      status: formData.status,
      createdAt: selectedProduct?.createdAt || Date.now(),
      updatedAt: Date.now(),
      updatedBy: 'System'
    };

    // Update global state
    const updatedProducts = selectedProduct
      ? products.map(prod => prod.id === selectedProduct.id ? newProduct : prod)
      : [...products, newProduct];

    if (window.App?.state) {
      window.App.state.products = updatedProducts;
    }

    setProducts(updatedProducts);
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedProduct(null);
    resetForm();

    toast.success(selectedProduct ? 'แก้ไขสินค้าเรียบร้อย' : 'เพิ่มสินค้าเรียบร้อย');
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId || '',
      price: product.price,
      cost: product.cost,
      sku: product.sku,
      stockTracking: product.stockTracking,
      stockQuantity: product.stockQuantity || 0,
      minimumStock: product.minimumStock || 0,
      unit: product.unit || 'ชิ้น',
      optionGroupIds: product.optionGroupIds,
      imageUrl: product.imageUrl || '',
      status: product.status
    });
    setShowEditModal(true);
  };

  const handleDelete = (product: Product) => {
    if (confirm(`ต้องการลบสินค้า "${product.name}" หรือไม่?\n\nการดำเนินการนี้ไม่สามารถยกเลิกได้`)) {
      const updatedProducts = products.filter(p => p.id !== product.id);
      
      if (window.App?.state) {
        window.App.state.products = updatedProducts;
      }
      
      setProducts(updatedProducts);
      toast.success('ลบสินค้าเรียบร้อย');
    }
  };

  const openAddModal = () => {
    resetForm();
    setSelectedProduct(null);
    setShowAddModal(true);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'ไม่ระบุ';
  };

  const getSubcategoryName = (subcategoryId?: string) => {
    if (!subcategoryId) return '';
    for (const category of categories) {
      const subcategory = category.subcategories.find(s => s.id === subcategoryId);
      if (subcategory) return subcategory.name;
    }
    return '';
  };

  const getSelectedCategory = () => {
    return categories.find(c => c.id === formData.categoryId);
  };

  const handleOptionGroupToggle = (groupId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      optionGroupIds: checked
        ? [...prev.optionGroupIds, groupId]
        : prev.optionGroupIds.filter(id => id !== groupId)
    }));
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Package className="w-8 h-8 mr-3 text-red-900" />
              รายการสินค้า
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              จัดการข้อมูลสินค้าและเชื่อมต่อกับตัวเลือกเพิ่มเติม
            </p>
          </div>
          
          {/* Search and Filter */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหาสินค้า หรือ SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="หมวดหมู่" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกหมวดหมู่</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <div className="space-y-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Product Image */}
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            const nextSibling = (e.target as HTMLImageElement).nextElementSibling;
                            if (nextSibling) {
                              (nextSibling as HTMLElement).style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <Package className={`w-8 h-8 text-gray-400 ${product.imageUrl ? 'hidden' : 'flex'}`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-bold text-lg text-gray-900">{product.name}</h3>
                        <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                          {product.status === 'active' ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">หมวด:</span> {getCategoryName(product.categoryId)}
                          {product.subcategoryId && (
                            <span> → {getSubcategoryName(product.subcategoryId)}</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">SKU:</span> {product.sku}
                        </div>
                        <div className="text-green-600 font-medium">
                          ฿{product.price.toFixed(2)}
                        </div>
                        {product.optionGroupIds.length > 0 && (
                          <div>
                            <Badge variant="outline">
                              {product.optionGroupIds.length} กลุ่มตัวเลือก
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(product)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(product)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || filterCategory !== 'all' ? 'ไม่พบสินค้า' : 'ยังไม่มีสินค้า'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filterCategory !== 'all' 
                  ? 'ลองเปลี่ยนคำค้นหาหรือหมวดหมู่' 
                  : 'เริ่มต้นด้วยการเพิ่มสินค้าแรก'}
              </p>
              {!searchTerm && filterCategory === 'all' && (
                <Button onClick={openAddModal} className="bg-red-900 hover:bg-red-800">
                  <Plus className="w-4 h-4 mr-2" />
                  เพิ่มสินค้า
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={openAddModal}
        className="fixed bottom-6 right-6 w-14 h-14 bg-red-900 hover:bg-red-800 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all z-10"
        title="เพิ่มสินค้า"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal || showEditModal} onOpenChange={(open) => {
        if (!open) {
          setShowAddModal(false);
          setShowEditModal(false);
          setSelectedProduct(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
            </DialogTitle>
            <DialogDescription>
              กรอกข้อมูลสินค้าและเลือกตัวเลือกเพิ่มเติม
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div>
              <Label htmlFor="productName">ชื่อสินค้า *</Label>
              <Input
                id="productName"
                placeholder="เช่น กาแฟโบราณ, ข้าวผัดไก่"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">หมวดหมู่/ประเภทหลัก *</Label>
                <Select value={formData.categoryId} onValueChange={(value) => 
                  setFormData(prev => ({ ...prev, categoryId: value, subcategoryId: '' }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกหมวดหมู่" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="subcategory">ประเภทย่อย</Label>
                <Select 
                  value={formData.subcategoryId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, subcategoryId: value }))}
                  disabled={!formData.categoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกประเภทย่อย (ถ้ามี)" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSelectedCategory()?.subcategories.map((subcategory) => (
                      <SelectItem key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">ราคาขาย *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    className="pl-10"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="cost">ต้นทุน</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="cost"
                    type="number"
                    placeholder="0.00"
                    value={formData.cost}
                    onChange={(e) => setFormData(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                    className="pl-10"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                placeholder="รหัสสินค้า (ปล่อยว่างเพื่อสร้างอัตโนมัติ)"
                value={formData.sku}
                onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
              />
            </div>

            {/* Image URL */}
            <div>
              <Label htmlFor="imageUrl">รูปภาพสินค้า</Label>
              <Input
                id="imageUrl"
                placeholder="URL รูปภาพ (เช่น https://example.com/image.jpg)"
                value={formData.imageUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
              />
              {formData.imageUrl && (
                <div className="mt-2">
                  <img 
                    src={formData.imageUrl} 
                    alt="Preview" 
                    className="w-20 h-20 object-cover rounded-lg border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Stock Management */}
            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="stockTracking" 
                  checked={formData.stockTracking}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, stockTracking: checked }))}
                />
                <Label htmlFor="stockTracking" className="text-sm">
                  เปิดใช้งานการติดตามสต็อกสินค้า
                </Label>
              </div>

              {formData.stockTracking && (
                <div className="grid grid-cols-3 gap-4 ml-6">
                  <div>
                    <Label htmlFor="stockQuantity">สต็อกปัจจุบัน</Label>
                    <Input
                      id="stockQuantity"
                      type="number"
                      placeholder="0"
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData(prev => ({ ...prev, stockQuantity: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="minimumStock">สต็อกขั้นต่ำ</Label>
                    <Input
                      id="minimumStock"
                      type="number"
                      placeholder="0"
                      value={formData.minimumStock}
                      onChange={(e) => setFormData(prev => ({ ...prev, minimumStock: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">หน่วยนับ</Label>
                    <Select value={formData.unit} onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ชิ้น">ชิ้น</SelectItem>
                        <SelectItem value="แก้ว">แก้ว</SelectItem>
                        <SelectItem value="จาน">จาน</SelectItem>
                        <SelectItem value="ถ้วย">ถ้วย</SelectItem>
                        <SelectItem value="กิโลกรัม">กิโลกรัม</SelectItem>
                        <SelectItem value="ลิตร">ลิตร</SelectItem>
                        <SelectItem value="กล่อง">กล่อง</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            <div>
              <Label className="text-base font-medium">ตัวเลือกเพิ่มเติมที่ใช้กับสินค้านี้</Label>
              <p className="text-sm text-gray-600 mb-3">เลือกกลุ่มตัวเลือกที่ต้องการแสดงเมื่อลูกค้าสั่งสินค้านี้</p>
              
              {optionGroups.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto border rounded-lg p-4">
                  {optionGroups.map((group) => (
                    <div key={group.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <Checkbox
                        id={`group-${group.id}`}
                        checked={formData.optionGroupIds.includes(group.id)}
                        onCheckedChange={(checked) => handleOptionGroupToggle(group.id, checked as boolean)}
                      />
                      <div className="flex-1">
                        <Label htmlFor={`group-${group.id}`} className="font-medium">
                          {group.name}
                        </Label>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={group.type === 'single' ? 'default' : 'secondary'} className="text-xs">
                            {group.type === 'single' ? 'เลือกได้ 1' : 'เลือกได้หลาย'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {group.options.length} ตัวเลือก
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {group.options.slice(0, 3).map(opt => opt.name).join(', ')}
                          {group.options.length > 3 && '...'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
                  <SettingsIcon className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    ยังไม่มีกลุ่มตัวเลือก กรุณาไปที่แท็บ "ตัวเลือกเพิ่มเติม" เพื่อสร้างก่อน
                  </p>
                </div>
              )}
            </div>

            {selectedProduct && (
              <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded">
                <p>อัปเดตล่าสุดโดย: {selectedProduct.updatedBy}</p>
                <p>เวลา: {new Date(selectedProduct.updatedAt).toLocaleString('th-TH')}</p>
              </div>
            )}
          </div>
          
          <div className="flex space-x-2 mt-6">
            {selectedProduct && (
              <Button
                variant="destructive"
                onClick={() => {
                  setShowEditModal(false);
                  handleDelete(selectedProduct);
                }}
                className="mr-auto"
              >
                ลบสินค้า
              </Button>
            )}
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setShowAddModal(false);
                setShowEditModal(false);
                setSelectedProduct(null);
                resetForm();
              }}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-red-900 hover:bg-red-800"
            >
              {selectedProduct ? 'บันทึก' : 'เพิ่ม'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}