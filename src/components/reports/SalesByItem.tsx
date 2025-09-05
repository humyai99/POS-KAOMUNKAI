import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Search, Download, FileText, Package } from 'lucide-react';

interface SalesByItemProps {
  data: any;
  loading: boolean;
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

export default function SalesByItem({ data, loading }: SalesByItemProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'quantity' | 'revenue' | 'name'>('revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');

  // Calculate item sales data
  const itemSalesData = useMemo(() => {
    if (loading || !data.orders) return [];

    const itemMap = new Map();
    
    data.orders.forEach((order: any) => {
      order.items?.forEach((item: any) => {
        const key = item.sku || item.name;
        if (!itemMap.has(key)) {
          itemMap.set(key, {
            name: item.name,
            sku: key,
            quantity: 0,
            revenue: 0,
            orders: 0,
            averagePrice: 0,
            category: item.category || 'ไม่ระบุ'
          });
        }
        
        const itemData = itemMap.get(key);
        itemData.quantity += item.quantity;
        itemData.revenue += item.price * item.quantity;
        itemData.orders += 1;
        itemData.averagePrice = itemData.revenue / itemData.quantity;
      });
    });

    return Array.from(itemMap.values()).sort((a, b) => {
      if (sortBy === 'quantity') {
        return sortOrder === 'desc' ? b.quantity - a.quantity : a.quantity - b.quantity;
      } else if (sortBy === 'revenue') {
        return sortOrder === 'desc' ? b.revenue - a.revenue : a.revenue - b.revenue;
      } else {
        return sortOrder === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
      }
    });
  }, [data, loading, sortBy, sortOrder]);

  // Filter data by search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return itemSalesData;
    
    return itemSalesData.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [itemSalesData, searchQuery]);

  // Prepare chart data
  const chartData = useMemo(() => {
    return filteredData.slice(0, 10).map((item, index) => ({
      ...item,
      color: COLORS[index % COLORS.length]
    }));
  }, [filteredData]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalRevenue = filteredData.reduce((sum, item) => sum + item.revenue, 0);
    const totalQuantity = filteredData.reduce((sum, item) => sum + item.quantity, 0);
    const topItem = filteredData[0];
    const averageOrderValue = totalQuantity > 0 ? totalRevenue / totalQuantity : 0;

    return {
      totalRevenue,
      totalQuantity,
      totalItems: filteredData.length,
      topItem,
      averageOrderValue
    };
  }, [filteredData]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Export functions
  const exportToCSV = () => {
    const headers = [
      'ชื่อสินค้า',
      'SKU',
      'หมวดหมู่',
      'จำนวนที่ขาย',
      'ยอดขายรวม',
      'ราคาเฉลี่ย',
      'จำนวนออเดอร์'
    ];

    const csvContent = [
      headers.join(','),
      ...filteredData.map(item => [
        item.name,
        item.sku,
        item.category,
        item.quantity,
        item.revenue.toFixed(2),
        item.averagePrice.toFixed(2),
        item.orders
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ยอดขายตามสินค้า-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportChart = () => {
    // Create canvas for chart export
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 800;
    canvas.height = 600;
    
    if (ctx) {
      // Background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Title
      ctx.fillStyle = '#761F1C';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('ยอดขายตามสินค้า', canvas.width / 2, 40);
      
      // Stats
      ctx.fillStyle = '#333';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('สรุปหลัก:', 50, 100);
      
      ctx.font = '14px Arial';
      const stats = [
        `จำนวนสินค้าทั้งหมด: ${summaryStats.totalItems} รายการ`,
        `จำนวนที่ขายรวม: ${summaryStats.totalQuantity.toLocaleString()} ชิ้น`,
        `ยอดขายรวม: ${formatCurrency(summaryStats.totalRevenue)}`,
        `สินค้าขายดีที่สุด: ${summaryStats.topItem?.name || 'ไม่มีข้อมูล'}`
      ];
      
      stats.forEach((stat, index) => {
        ctx.fillText(stat, 70, 130 + (index * 25));
      });
      
      // Simple bar chart
      ctx.fillStyle = '#761F1C';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('Top 10 สินค้าขายดี:', 50, 260);
      
      const chartX = 50;
      const chartY = 290;
      const chartWidth = 700;
      const chartHeight = 250;
      const maxValue = Math.max(...chartData.map(d => d.revenue));
      
      chartData.forEach((item, index) => {
        const barHeight = (item.revenue / maxValue) * chartHeight;
        const barWidth = chartWidth / chartData.length;
        const x = chartX + (index * barWidth);
        const y = chartY + chartHeight - barHeight;
        
        ctx.fillStyle = item.color;
        ctx.fillRect(x, y, barWidth - 10, barHeight);
        
        // Label
        ctx.fillStyle = '#333';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        const maxLabelLength = 10;
        const label = item.name.length > maxLabelLength 
          ? item.name.substring(0, maxLabelLength) + '...' 
          : item.name;
        ctx.fillText(label, x + barWidth / 2, chartY + chartHeight + 15);
      });
    }
    
    canvas.toBlob((blob) => {
      if (blob) {
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `ยอดขายตามสินค้า-กราฟ-${new Date().toISOString().split('T')[0]}.png`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setViewMode('chart')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'chart'
                  ? 'bg-[#761F1C] text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              กราฟ
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#761F1C] text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              ตาราง
            </button>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={exportToCSV} 
            variant="outline" 
            className="gap-2"
            disabled={loading || filteredData.length === 0}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button 
            onClick={exportChart} 
            variant="outline" 
            className="gap-2"
            disabled={loading || chartData.length === 0}
          >
            <FileText className="w-4 h-4" />
            Export กราฟ
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Package className="w-4 h-4" />
              จำนวนสินค้า
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {loading ? '...' : summaryStats.totalItems.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">รายการสินค้า</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">จำนวนที่ขาย</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {loading ? '...' : summaryStats.totalQuantity.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">ชิ้น</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">ยอดขายรวม</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {loading ? '...' : formatCurrency(summaryStats.totalRevenue)}
            </div>
            <p className="text-xs text-gray-500">บาท</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">ราคาเฉลี่ย</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {loading ? '...' : formatCurrency(summaryStats.averageOrderValue)}
            </div>
            <p className="text-xs text-gray-500">ต่อชิ้น</p>
          </CardContent>
        </Card>
      </div>

      {viewMode === 'chart' ? (
        /* Charts */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>สัดส่วนยอดขายตามสินค้า (Top 10)</CardTitle>
              <CardDescription>แสดงสัดส่วนยอดขายของ 10 สินค้าขายดี</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
                  <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: any) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="revenue"
                      >
                        {chartData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [formatCurrency(value), 'ยอดขาย']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>ยอดขายตามสินค้า (Top 10)</CardTitle>
              <CardDescription>เปรียบเทียบยอดขายของสินค้าต่างๆ</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
                  <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip formatter={(value: number) => [formatCurrency(value), 'ยอดขาย']} />
                      <Bar dataKey="revenue" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Table View */
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>รายละเอียดยอดขายตามสินค้า</CardTitle>
                <CardDescription>แสดงข้อมูลยอดขายทั้งหมดของแต่ละสินค้า</CardDescription>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="ค้นหาสินค้า..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-48"
                  />
                </div>
                
                {/* Sort Options */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="revenue">เรียงตามยอดขาย</option>
                  <option value="quantity">เรียงตามจำนวน</option>
                  <option value="name">เรียงตามชื่อ</option>
                </select>
                
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ลำดับ</TableHead>
                    <TableHead>ชื่อสินค้า</TableHead>
                    <TableHead>หมวดหมู่</TableHead>
                    <TableHead className="text-right">จำนวนที่ขาย</TableHead>
                    <TableHead className="text-right">ยอดขายรวม</TableHead>
                    <TableHead className="text-right">ราคาเฉลี่ย</TableHead>
                    <TableHead className="text-right">จำนวนออเดอร์</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        กำลังโหลดข้อมูล...
                      </TableCell>
                    </TableRow>
                  ) : filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        ไม่พบข้อมูลสินค้า
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((item, index) => (
                      <TableRow key={item.sku} className="hover:bg-gray-50">
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.sku}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{item.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {item.quantity.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-green-600">
                          {formatCurrency(item.revenue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.averagePrice)}
                        </TableCell>
                        <TableCell className="text-right text-gray-600">
                          {item.orders}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Table Footer */}
            {!loading && filteredData.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">รวมสินค้า:</span>
                    <div className="font-semibold">{filteredData.length} รายการ</div>
                  </div>
                  <div>
                    <span className="text-gray-600">รวมจำนวน:</span>
                    <div className="font-semibold">{summaryStats.totalQuantity.toLocaleString()} ชิ้น</div>
                  </div>
                  <div>
                    <span className="text-gray-600">รวมยอดขาย:</span>
                    <div className="font-semibold text-green-600">{formatCurrency(summaryStats.totalRevenue)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">ราคาเฉลี่ย:</span>
                    <div className="font-semibold text-orange-600">{formatCurrency(summaryStats.averageOrderValue)}</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}