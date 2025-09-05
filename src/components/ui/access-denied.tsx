import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './dialog';
import { Button } from './button';
import { Card, CardContent } from './card';
import { Lock, ArrowLeft, Mail } from 'lucide-react';

interface AccessDeniedModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageName?: string;
}

export function AccessDeniedModal({ isOpen, onClose, pageName = 'รายงานโดยละเอียด' }: AccessDeniedModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
            <Lock className="w-6 h-6 text-red-600" />
          </div>
          <DialogTitle className="text-center">การเข้าถึงถูกจำกัด</DialogTitle>
          <DialogDescription className="text-center">
            สิทธิ์ของคุณไม่ครอบคลุมหน้า '{pageName}'
            <br />
            กรุณาติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์เพิ่มเติม
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            ปิด
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              // TODO: Implement request access functionality
              alert('ระบบจะส่งคำขอสิทธิ์ไปยังผู้ดูแลระบบ');
              onClose();
            }}
            className="flex-1 gap-2"
          >
            <Mail className="w-4 h-4" />
            ขอสิทธิ์เพิ่มเติม
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AccessDeniedPageProps {
  pageName?: string;
  onGoBack: () => void;
}

export function AccessDeniedPage({ pageName = 'รายงานโดยละเอียด', onGoBack }: AccessDeniedPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 to-red-700 p-4 flex items-center justify-center">
      <div className="max-w-md mx-auto">
        <Card className="bg-white/95 backdrop-blur">
          <CardContent className="p-8 text-center">
            {/* Lock Icon */}
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full">
              <Lock className="w-10 h-10 text-red-600" />
            </div>
            
            {/* Title */}
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              การเข้าถึงถูกจำกัด
            </h1>
            
            {/* Description */}
            <p className="text-gray-600 mb-2">
              สิทธิ์ของคุณไม่ครอบคลุมหน้า
            </p>
            <p className="text-lg font-semibold text-gray-900 mb-6">
              '{pageName}'
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                หากคุณต้องการเข้าถึงหน้านี้ กรุณาติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์เพิ่มเติม
              </p>
            </div>
            
            {/* Actions */}
            <div className="space-y-3">
              <Button
                onClick={onGoBack}
                className="w-full bg-[#761F1C] hover:bg-[#5d1915] text-white gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                กลับหน้าหลัก
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  // TODO: Implement request access functionality
                  alert('ระบบจะส่งคำขอสิทธิ์ไปยังผู้ดูแลระบบ');
                }}
                className="w-full gap-2"
              >
                <Mail className="w-4 h-4" />
                ขอสิทธิ์เพิ่มเติม
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}