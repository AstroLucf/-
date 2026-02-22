import { useMemo } from 'react';
import { ASSET_CATEGORIES } from '@/utils/assets';
import type { Asset } from '@/utils/assets';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp, PieChart as PieChartIcon } from 'lucide-react';

interface DashboardProps {
  assets: Asset[];
}

export function Dashboard({ assets }: DashboardProps) {
  // 1. Calculate Asset Allocation (Pie Chart)
  const allocationData = useMemo(() => {
    const uniqueLatestAssets = new Map<string, Asset>();
    
    // Get latest entry for each asset
    assets.forEach(asset => {
      const key = `${asset.category}-${asset.subCategory}-${asset.name}`;
      const existing = uniqueLatestAssets.get(key);
      if (!existing || new Date(asset.date) > new Date(existing.date)) {
        uniqueLatestAssets.set(key, asset);
      }
    });

    const categoryTotals: Record<string, number> = {};
    let totalValue = 0;

    uniqueLatestAssets.forEach(asset => {
      if (!categoryTotals[asset.category]) {
        categoryTotals[asset.category] = 0;
      }
      categoryTotals[asset.category] += asset.value;
      totalValue += asset.value;
    });

    return ASSET_CATEGORIES.map(cat => ({
      name: cat.label,
      value: categoryTotals[cat.id] || 0,
      color: cat.id === 'current' ? '#f97316' : // Orange
             cat.id === 'financial' ? '#eab308' : // Yellow
             cat.id === 'physical' ? '#84cc16' : // Lime/Green
             '#3b82f6' // Blue (Insurance)
    })).filter(d => d.value > 0);
  }, [assets]);

  // 2. Calculate Net Worth Trend (Area Chart)
  const trendData = useMemo(() => {
    // Group all records by month
    const monthlyData: Record<string, number> = {};
    const assetLastValues: Record<string, number> = {};
    
    // Sort all assets by date
    const sortedAssets = [...assets].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // We need to simulate the total value over time.
    // A simple way is to take snapshots at the end of each month.
    // Or, for every data point, sum up the latest known values of ALL assets at that point in time.
    
    // Let's create a timeline of all unique dates
    const dates = Array.from(new Set(sortedAssets.map(a => a.date))).sort();
    
    const timeline = dates.map(date => {
      // Update the "current" value of the changed asset
      const assetsOnThisDay = sortedAssets.filter(a => a.date === date);
      assetsOnThisDay.forEach(a => {
        const key = `${a.category}-${a.subCategory}-${a.name}`;
        assetLastValues[key] = a.value;
      });

      // Sum all known values
      const total = Object.values(assetLastValues).reduce((sum, v) => sum + v, 0);
      
      return {
        date,
        value: total
      };
    });

    // If too many points, maybe simplify? For now, show all.
    return timeline;
  }, [assets]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-orange-100 rounded-xl shadow-lg">
          <p className="text-sm font-medium text-foreground mb-1">{label}</p>
          <p className="text-primary font-bold font-mono">
            {new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* Asset Allocation */}
      <Card className="shadow-warm border-none bg-white/80 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center gap-2 text-foreground">
            <PieChartIcon className="w-5 h-5 text-primary" />
            资产分布
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocationData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {allocationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(value)}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Net Worth Trend */}
      <Card className="shadow-warm border-none bg-white/80 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center gap-2 text-foreground">
            <TrendingUp className="w-5 h-5 text-primary" />
            财富走势
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fed7aa" opacity={0.5} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#9ca3af' }} 
                axisLine={false} 
                tickLine={false}
                minTickGap={30}
              />
              <YAxis 
                hide={true} 
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#f97316" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
