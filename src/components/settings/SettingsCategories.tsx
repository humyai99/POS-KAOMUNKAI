import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Plus,
  Search,
  Tags,
  Edit,
  Trash2,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';
import { Category, Subcategory } from '../../types';
import { toast } from 'sonner@2.0.3';

export default function SettingsCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    color: '#761F1C',
    icon: '',
    imageUrl: '',
    subcategories: [{ name: '' }]
  });

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    if (window.App?.state?.categories) {
      setCategories(window.App.state.categories);
    }
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      color: '#761F1C',
      icon: '',
      imageUrl: '',
      subcategories: [{ name: '' }]
    });
  };

  const addSubcategory = () => {
    setFormData(prev => ({
      ...prev,
      subcategories: [...prev.subcategories, { name: '' }]
    }));
  };

  const updateSubcategory = (index: number, name: string) => {
    setFormData(prev => ({
      ...prev,
      subcategories: prev.subcategories.map((sub, i) => 
        i === index ? { name } : sub
      )
    }));
  };

  const removeSubcategory = (index: number) => {
    if (formData.subcategories.length > 1) {
      setFormData(prev => ({
        ...prev,
        subcategories: prev.subcategories.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('กรุณากรอกชื่อหมวดหมู่');
      return;
    }

    const validSubcategories = formData.subcategories
      .filter(sub => sub.name.trim())
      .map(sub => ({
        id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: sub.name.trim(),
        categoryId: ''
      }));

    const newCategory: Category = {
      id: selectedCategory?.id || `cat_${Date.now()}`,
      name: formData.name.trim(),
      color: formData.color,
      icon: formData.icon,
      imageUrl: formData.imageUrl || undefined,
      subcategories: validSubcategories.map(sub => ({
        ...sub,
        categoryId: selectedCategory?.id || `cat_${Date.now()}`
      })),
      createdAt: selectedCategory?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    // Update global state
    const updatedCategories = selectedCategory
      ? categories.map(cat => cat.id === selectedCategory.id ? newCategory : cat)
      : [...categories, newCategory];

    if (window.App?.state) {
      window.App.state.categories = updatedCategories;
    }

    setCategories(updatedCategories);
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedCategory(null);
    resetForm();

    toast.success(selectedCategory ? 'แก้ไขหมวดหมู่เรียบร้อย' : 'เพิ่มหมวดหมู่เรียบร้อย');
  };

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      color: category.color || '#761F1C',
      icon: category.icon || '',
      imageUrl: (category as any).imageUrl || '',
      subcategories: category.subcategories.length > 0 
        ? category.subcategories.map(sub => ({ name: sub.name }))
        : [{ name: '' }]
    });
    setShowEditModal(true);
  };

  const handleDelete = (category: Category) => {
    if (confirm(`ต้องการลบหมวดหมู่ \"${category.name}\" หรือไม่?\n\nสินค้าที่ผูกอยู่จะไม่ถูกลบ แต่จะถูกทำเป็นไม่ระบุหมวดหมู่`)) {
      const updatedCategories = categories.filter(cat => cat.id !== category.id);
      
      if (window.App?.state) {
        window.App.state.categories = updatedCategories;
      }
      
      setCategories(updatedCategories);
      toast.success('ลบหมวดหมู่เรียบร้อย');
    }
  };

  const openAddModal = () => {
    resetForm();
    setSelectedCategory(null);
    setShowAddModal(true);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Tags className="w-8 h-8 mr-3 text-red-900" />
              หมวดหมู่
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              จัดการหมวดหมู่และประเภทย่อยของสินค้า พร้อมรูปภาพ
            </p>
          </div>
          
          {/* Search */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหาหมวดหมู่..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {(category as any).imageUrl ? (
                      <img 
                        src={(category as any).imageUrl} 
                        alt={category.name}
                        className="w-8 h-8 rounded-full mr-3 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                          (e.target as HTMLImageElement).nextElementSibling?.removeAttribute('style');
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ 
                        backgroundColor: category.color || '#761F1C',
                        display: (category as any).imageUrl ? 'none' : 'block'
                      }}
                    />
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(category)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {(category as any).imageUrl && (
                  <div className="mb-3">
                    <img 
                      src={(category as any).imageUrl} 
                      alt={category.name}
                      className="w-full h-32 object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                {category.subcategories.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">ประเภทย่อย:</p>
                    {category.subcategories.map((sub) => (
                      <div key={sub.id} className="flex items-center text-sm text-gray-600">
                        <ChevronRight className="w-3 h-3 mr-1" />
                        {sub.name}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">ไม่มีประเภทย่อย</p>
                )}
              </CardContent>
            </Card>
          ))}

          {filteredCategories.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Tags className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'ไม่พบหมวดหมู่' : 'ยังไม่มีหมวดหมู่'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? 'ลองค้นหาด้วยคำอื่น' : 'เริ่มต้นด้วยการเพิ่มหมวดหมู่แรก'}
              </p>
              {!searchTerm && (
                <Button onClick={openAddModal} className="bg-red-900 hover:bg-red-800">
                  <Plus className="w-4 h-4 mr-2" />
                  เพิ่มหมวดหมู่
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
        title="เพิ่มหมวดหมู่"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal || showEditModal} onOpenChange={(open) => {
        if (!open) {
          setShowAddModal(false);
          setShowEditModal(false);
          setSelectedCategory(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
            </DialogTitle>
            <DialogDescription>
              กรอกข้อมูลหมวดหมู่และประเภทย่อย
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="categoryName">ชื่อหมวดหมู่ *</Label>
              <Input
                id="categoryName"
                placeholder="เช่น ข้าว, น้ำ, ชา"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="categoryImageUrl">รูปภาพหมวดหมู่</Label>
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-gray-500" />
                <Input
                  id="categoryImageUrl"
                  placeholder="URL ของรูปภาพ (ไม่บังคับ)"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  className="flex-1"
                />
              </div>
              {formData.imageUrl && (
                <div className="mt-2">
                  <img 
                    src={formData.imageUrl} 
                    alt="ตัวอย่างรูปภาพ"
                    className="w-16 h-16 object-cover rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="categoryColor">สี</Label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  id="categoryColor"
                  value={formData.color}
                  onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                />
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                ใช้งานเมื่อไม่มีรูปภาพ
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>ประเภทย่อย</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSubcategory}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  เพิ่ม
                </Button>
              </div>
              <div className="space-y-2">
                {formData.subcategories.map((sub, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Input
                      placeholder="เช่น โซดา, นม, กาแฟ"
                      value={sub.name}
                      onChange={(e) => updateSubcategory(index, e.target.value)}
                      className="flex-1"
                    />
                    {formData.subcategories.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSubcategory(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2 mt-6">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setShowAddModal(false);
                setShowEditModal(false);
                setSelectedCategory(null);
                resetForm();
              }}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-red-900 hover:bg-red-800"
            >
              {selectedCategory ? 'บันทึก' : 'เพิ่ม'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}