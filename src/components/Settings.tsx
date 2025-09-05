import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { 
  ArrowLeft, 
  Package,
  Tags,
  Settings as SettingsIcon
} from 'lucide-react';
import SettingsProducts from './settings/SettingsProducts';
import SettingsCategories from './settings/SettingsCategories';
import SettingsOptions from './settings/SettingsOptions';

interface SettingsProps {
  onBack: () => void;
}

type SettingsTab = 'products' | 'categories' | 'options';

export default function Settings({ onBack }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('products');

  const tabs = [
    {
      id: 'products' as SettingsTab,
      name: 'รายการสินค้า',
      icon: Package,
      component: SettingsProducts
    },
    {
      id: 'categories' as SettingsTab,
      name: 'หมวดหมู่',
      icon: Tags,
      component: SettingsCategories
    },
    {
      id: 'options' as SettingsTab,
      name: 'ตัวเลือกเพิ่มเติม',
      icon: SettingsIcon,
      component: SettingsOptions
    }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || SettingsProducts;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <Button 
            onClick={onBack}
            variant="outline" 
            size="sm"
            className="mb-4 w-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            กลับ
          </Button>
          <h1 className="font-bold text-lg text-gray-900">ตั้งค่าระบบ</h1>
          <p className="text-sm text-gray-600 mt-1">จัดการสินค้าและตัวเลือก</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-red-50 text-red-900 border border-red-200'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="font-medium">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t">
          <div className="text-xs text-gray-500">
            <p>เสน่ห์ข้าวมันไก่</p>
            <p>ระบบ POS v1.0.0</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <ActiveComponent />
      </div>
    </div>
  );
}