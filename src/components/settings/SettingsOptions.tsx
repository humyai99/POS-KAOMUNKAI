import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Plus,
  Search,
  Settings as SettingsIcon,
  Edit,
  Trash2,
  DollarSign
} from 'lucide-react';
import { OptionGroup, Option } from '../../types';
import { toast } from 'sonner@2.0.3';

export default function SettingsOptions() {
  const [optionGroups, setOptionGroups] = useState<OptionGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<OptionGroup | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'single' as 'single' | 'multi',
    options: [{ name: '', price: 0 }],
    defaultOption: ''
  });

  // Load option groups on mount
  useEffect(() => {
    loadOptionGroups();
  }, []);

  const loadOptionGroups = () => {
    if (window.App?.state?.optionGroups) {
      setOptionGroups(window.App.state.optionGroups);
    }
  };

  const filteredGroups = optionGroups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'single',
      options: [{ name: '', price: 0 }],
      defaultOption: ''
    });
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { name: '', price: 0 }]
    }));
  };

  const updateOption = (index: number, field: 'name' | 'price', value: string | number) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => 
        i === index ? { ...opt, [field]: value } : opt
      )
    }));
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 1) {
      setFormData(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('กรุณากรอกชื่อกลุ่มตัวเลือก');
      return;
    }

    const validOptions = formData.options.filter(opt => opt.name.trim());
    if (validOptions.length === 0) {
      toast.error('กรุณาเพิ่มตัวเลือกอย่างน้อย 1 รายการ');
      return;
    }

    const groupId = selectedGroup?.id || `opt_group_${Date.now()}`;
    const optionsWithIds: Option[] = validOptions.map((opt, index) => ({
      id: selectedGroup?.options[index]?.id || `opt_${Date.now()}_${index}`,
      name: opt.name.trim(),
      price: opt.price,
      optionGroupId: groupId
    }));

    const newGroup: OptionGroup = {
      id: groupId,
      name: formData.name.trim(),
      type: formData.type,
      options: optionsWithIds,
      defaultOption: formData.defaultOption,
      createdAt: selectedGroup?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    // Update global state
    const updatedGroups = selectedGroup
      ? optionGroups.map(group => group.id === selectedGroup.id ? newGroup : group)
      : [...optionGroups, newGroup];

    if (window.App?.state) {
      window.App.state.optionGroups = updatedGroups;
    }

    setOptionGroups(updatedGroups);
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedGroup(null);
    resetForm();

    toast.success(selectedGroup ? 'แก้ไขกลุ่มตัวเลือกเรียบร้อย' : 'เพิ่มกลุ่มตัวเลือกเรียบร้อย');
  };

  const handleEdit = (group: OptionGroup) => {
    setSelectedGroup(group);
    setFormData({
      name: group.name,
      type: group.type,
      options: group.options.length > 0 
        ? group.options.map(opt => ({ name: opt.name, price: opt.price }))
        : [{ name: '', price: 0 }],
      defaultOption: group.defaultOption || ''
    });
    setShowEditModal(true);
  };

  const handleDelete = (group: OptionGroup) => {
    if (confirm(`ต้องการลบกลุ่มตัวเลือก "${group.name}" หรือไม่?\n\nสินค้าที่ผูกอยู่จะไม่แสดงตัวเลือกนี้อีก`)) {
      const updatedGroups = optionGroups.filter(g => g.id !== group.id);
      
      if (window.App?.state) {
        window.App.state.optionGroups = updatedGroups;
      }
      
      setOptionGroups(updatedGroups);
      toast.success('ลบกลุ่มตัวเลือกเรียบร้อย');
    }
  };

  const openAddModal = () => {
    resetForm();
    setSelectedGroup(null);
    setShowAddModal(true);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <SettingsIcon className="w-8 h-8 mr-3 text-red-900" />
              ตัวเลือกเพิ่มเติม
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              จัดการกลุ่มตัวเลือกเช่น ขนาด ความหวาน ท็อปปิ้ง
            </p>
          </div>
          
          {/* Search */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหากลุ่มตัวเลือก..."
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
          {filteredGroups.map((group) => (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{group.name}</CardTitle>
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(group)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(group)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={group.type === 'single' ? 'default' : 'secondary'}>
                    {group.type === 'single' ? 'เลือกได้ 1' : 'เลือกได้หลาย'}
                  </Badge>
                  <Badge variant="outline">
                    {group.options.length} ตัวเลือก
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {group.options.slice(0, 3).map((option) => (
                    <div key={option.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{option.name}</span>
                      <span className="text-green-600 font-medium">
                        {option.price === 0 ? 'ฟรี' : `+฿${option.price}`}
                      </span>
                    </div>
                  ))}
                  {group.options.length > 3 && (
                    <div className="text-xs text-gray-500">
                      และอีก {group.options.length - 3} รายการ
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredGroups.length === 0 && (
            <div className="col-span-full text-center py-12">
              <SettingsIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'ไม่พบกลุ่มตัวเลือก' : 'ยังไม่มีกลุ่มตัวเลือก'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? 'ลองค้นหาด้วยคำอื่น' : 'เริ่มต้นด้วยการเพิ่มกลุ่มตัวเลือกแรก'}
              </p>
              {!searchTerm && (
                <Button onClick={openAddModal} className="bg-red-900 hover:bg-red-800">
                  <Plus className="w-4 h-4 mr-2" />
                  เพิ่มกลุ่มตัวเลือก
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
        title="เพิ่มกลุ่มตัวเลือก"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal || showEditModal} onOpenChange={(open) => {
        if (!open) {
          setShowAddModal(false);
          setShowEditModal(false);
          setSelectedGroup(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedGroup ? 'แก้ไขกลุ่มตัวเลือก' : 'สร้างกลุ่มตัวเลือกเพิ่มเติม'}
            </DialogTitle>
            <DialogDescription>
              กรอกข้อมูลกลุ่มตัวเลือกและรายการตัวเลือกย่อย
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div>
              <Label htmlFor="groupName">ชื่อกลุ่มตัวเลือกเพิ่มเติม *</Label>
              <Input
                id="groupName"
                placeholder="เช่น ขนาด, ความหวาน, ท็อปปิ้ง"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <Label>ชนิดการเลือก *</Label>
              <RadioGroup
                value={formData.type}
                onValueChange={(value: 'single' | 'multi') => 
                  setFormData(prev => ({ ...prev, type: value }))
                }
                className="flex space-x-6 mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label htmlFor="single">Single-select (เลือกได้ 1 เช่น ขนาด/ความหวาน)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="multi" id="multi" />
                  <Label htmlFor="multi">Multi-select (เลือกได้หลาย เช่น ท็อปปิ้ง)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label>รายการตัวเลือกย่อย *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  เพิ่มตัวเลือก
                </Button>
              </div>
              <div className="space-y-3">
                {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <Input
                        placeholder="เช่น M, L, หวาน 100%, บุกบราวน์ชูการ์"
                        value={option.name}
                        onChange={(e) => updateOption(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="w-32">
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={option.price}
                          onChange={(e) => updateOption(index, 'price', parseFloat(e.target.value) || 0)}
                          className="pl-10"
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </div>
                    {formData.options.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOption(index)}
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
                setSelectedGroup(null);
                resetForm();
              }}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 bg-red-900 hover:bg-red-800"
            >
              {selectedGroup ? 'บันทึก' : 'สร้าง'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}