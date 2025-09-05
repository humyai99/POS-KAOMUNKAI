import React from 'react';
import { Badge } from './badge';
import { UserRole } from '../../types';
import { Shield, ShieldCheck, ChefHat } from 'lucide-react';

interface RoleChipProps {
  role: UserRole;
  className?: string;
}

export function RoleChip({ role, className = '' }: RoleChipProps) {
  const getRoleConfig = (userRole: UserRole) => {
    switch (userRole) {
      case 'super-manager':
        return {
          label: 'Super Manager',
          icon: ShieldCheck,
          className: 'bg-purple-600 text-white border-purple-600'
        };
      case 'manager':
        return {
          label: 'Manager',
          icon: Shield,
          className: 'bg-blue-600 text-white border-blue-600'
        };
      case 'chef':
        return {
          label: 'Chef',
          icon: ChefHat,
          className: 'bg-orange-600 text-white border-orange-600'
        };
      default:
        return {
          label: 'Unknown',
          icon: Shield,
          className: 'bg-gray-600 text-white border-gray-600'
        };
    }
  };

  const config = getRoleConfig(role);
  const IconComponent = config.icon;

  return (
    <Badge className={`${config.className} gap-1 text-xs px-2 py-1 rounded-full ${className}`}>
      <IconComponent className="w-3 h-3" />
      {config.label}
    </Badge>
  );
}