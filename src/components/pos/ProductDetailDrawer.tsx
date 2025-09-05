import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/sheet';
import { X, Package } from 'lucide-react';
import { Product, OptionGroup, Option } from '../../types';

interface ProductDetailDrawerProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, selectedOptions: SelectedOptions, totalPrice: number) => void;
}

interface SelectedOptions {
  [groupId: string]: string[] | string; // string[] for multi-select, string for single-select
}

export default function ProductDetailDrawer({ 
  product, 
  isOpen, 
  onClose, 
  onAddToCart 
}: ProductDetailDrawerProps) {
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [optionGroups, setOptionGroups] = useState<OptionGroup[]>([]);

  // Load option groups when product changes
  useEffect(() => {
    if (!product) return;

    // Get option groups that are linked to this product
    const allOptionGroups = window.App?.state?.optionGroups || [];
    const linkedGroups = allOptionGroups.filter(group => 
      product.optionGroupIds.includes(group.id)
    );
    
    setOptionGroups(linkedGroups);

    // Initialize selected options with defaults
    const initialOptions: SelectedOptions = {};
    linkedGroups.forEach(group => {
      if (group.type === 'single' && group.defaultOption) {
        // Set default option for single-select groups
        initialOptions[group.id] = group.defaultOption;
      } else if (group.type === 'multi') {
        // Initialize empty array for multi-select groups
        initialOptions[group.id] = [];
      }
    });
    
    setSelectedOptions(initialOptions);
  }, [product]);

  // Calculate total price whenever selections change
  useEffect(() => {
    if (!product) return;

    let total = product.price; // Base price

    // Add option prices
    optionGroups.forEach(group => {
      const selection = selectedOptions[group.id];
      
      if (group.type === 'single' && typeof selection === 'string') {
        const option = group.options.find(opt => opt.id === selection);
        if (option) {
          total += option.price;
        }
      } else if (group.type === 'multi' && Array.isArray(selection)) {
        selection.forEach(optionId => {
          const option = group.options.find(opt => opt.id === optionId);
          if (option) {
            total += option.price;
          }
        });
      }
    });

    setTotalPrice(total);
  }, [selectedOptions, product, optionGroups]);

  if (!product) return null;

  const handleSingleSelect = (groupId: string, optionId: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [groupId]: optionId
    }));
  };

  const handleMultiSelect = (groupId: string, optionId: string, checked: boolean) => {
    setSelectedOptions(prev => {
      const currentSelection = prev[groupId] as string[] || [];
      
      if (checked) {
        return {
          ...prev,
          [groupId]: [...currentSelection, optionId]
        };
      } else {
        return {
          ...prev,
          [groupId]: currentSelection.filter(id => id !== optionId)
        };
      }
    });
  };

  const handleAddToCart = () => {
    onAddToCart(product, selectedOptions, totalPrice);
    onClose();
  };

  const getCategoryName = () => {
    const categories = window.App?.state?.categories || [];
    const category = categories.find(c => c.id === product.categoryId);
    return category?.name || '';
  };

  const getSubcategoryName = () => {
    if (!product.subcategoryId) return '';
    const categories = window.App?.state?.categories || [];
    for (const category of categories) {
      const subcategory = category.subcategories.find(s => s.id === product.subcategoryId);
      if (subcategory) return subcategory.name;
    }
    return '';
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <SheetTitle className="text-xl font-bold text-gray-900 mb-2">
                {product.name}
              </SheetTitle>
              <SheetDescription className="text-base mb-3">
                ราคาเริ่มต้น ฿{product.price.toFixed(2)}
              </SheetDescription>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  {getCategoryName()}
                  {getSubcategoryName() && ` → ${getSubcategoryName()}`}
                </Badge>
                <Badge variant="outline">{product.sku}</Badge>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </SheetHeader>

        {/* Product Image Placeholder */}
        <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-6">
          <Package className="w-16 h-16 text-gray-400" />
        </div>

        {/* Option Groups */}
        <div className="space-y-6">
          {optionGroups.map((group) => (
            <Card key={group.id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  {group.name}
                  <Badge variant={group.type === 'single' ? 'default' : 'secondary'}>
                    {group.type === 'single' ? 'เลือกได้ 1' : 'เลือกได้หลาย'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {group.type === 'single' ? (
                  <RadioGroup
                    value={selectedOptions[group.id] as string || ''}
                    onValueChange={(value) => handleSingleSelect(group.id, value)}
                  >
                    <div className="grid grid-cols-1 gap-3">
                      {group.options.map((option) => (
                        <div 
                          key={option.id} 
                          className="option-selector flex items-center justify-between p-3 border rounded-lg cursor-pointer"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleSingleSelect(group.id, option.id);
                          }}
                        >
                          <div className="flex items-center space-x-3 flex-1">
                            <RadioGroupItem 
                              value={option.id} 
                              id={`radio-${group.id}-${option.id}`}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <Label 
                              htmlFor={`radio-${group.id}-${option.id}`} 
                              className="font-medium cursor-pointer flex-1 select-none"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSingleSelect(group.id, option.id);
                              }}
                            >
                              {option.name}
                            </Label>
                          </div>
                          <div className="text-sm font-medium text-green-600 pointer-events-none">
                            {option.price === 0 ? 'ฟรี' : `+฿${option.price.toFixed(2)}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {group.options.map((option) => (
                      <div 
                        key={option.id} 
                        className="option-selector flex items-center justify-between p-3 border rounded-lg cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const isChecked = (selectedOptions[group.id] as string[] || []).includes(option.id);
                          handleMultiSelect(group.id, option.id, !isChecked);
                        }}
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          <Checkbox
                            id={`checkbox-${group.id}-${option.id}`}
                            checked={(selectedOptions[group.id] as string[] || []).includes(option.id)}
                            onCheckedChange={(checked) => 
                              handleMultiSelect(group.id, option.id, checked as boolean)
                            }
                            onClick={(e) => e.stopPropagation()}
                          />
                          <Label 
                            htmlFor={`checkbox-${group.id}-${option.id}`} 
                            className="font-medium cursor-pointer flex-1 select-none"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const isChecked = (selectedOptions[group.id] as string[] || []).includes(option.id);
                              handleMultiSelect(group.id, option.id, !isChecked);
                            }}
                          >
                            {option.name}
                          </Label>
                        </div>
                        <div className="text-sm font-medium text-green-600 pointer-events-none">
                          {option.price === 0 ? 'ฟรี' : `+฿${option.price.toFixed(2)}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {optionGroups.length === 0 && (
            <div className="text-center py-8">
              <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">สินค้านี้ไม่มีตัวเลือกเพิ่มเติม</p>
            </div>
          )}
        </div>

        {/* Bottom Price Summary and Add Button */}
        <div className="sticky bottom-0 bg-white border-t mt-8 pt-6 -mx-6 px-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">ราคารวม</p>
              <p className="text-2xl font-bold text-green-600">
                ฿{totalPrice.toFixed(2)}
              </p>
            </div>
            <Button
              onClick={handleAddToCart}
              className="bg-red-900 hover:bg-red-800 text-white px-8 py-3 text-lg"
              size="lg"
            >
              เพิ่มลงตะกร้า
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}