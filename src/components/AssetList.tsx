import { useState, useMemo } from 'react';
import { getAssetLabel, formatCurrency } from '@/utils/assets';
import type { Asset } from '@/utils/assets';
import { Card, CardTitle, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, TrendingUp, TrendingDown, Minus, ArrowUpRight, ArrowDownRight, ChevronRight, History, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface AssetListProps {
  assets: Asset[];
  onDeleteAsset: (asset: Asset) => void;
}

export function AssetList({ assets, onDeleteAsset }: AssetListProps) {
  const [selectedAssetKey, setSelectedAssetKey] = useState<string | null>(null);

  // Group assets by unique key (Category + SubCategory + Name)
  // And find the latest entry for each group
  const uniqueAssets = useMemo(() => {
    const grouped = new Map<string, { latest: Asset; history: Asset[] }>();

    assets.forEach(asset => {
      const key = `${asset.category}-${asset.subCategory}-${asset.type || ''}-${asset.name}`;
      
      if (!grouped.has(key)) {
        grouped.set(key, { latest: asset, history: [] });
      }
      
      const group = grouped.get(key)!;
      group.history.push(asset);
      
      // Update latest if this asset is newer
      if (new Date(asset.date) > new Date(group.latest.date)) {
        group.latest = asset;
      }
    });

    // Sort history for each group
    grouped.forEach(group => {
      group.history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });

    return Array.from(grouped.values()).map(g => g.latest).sort((a, b) => b.value - a.value);
  }, [assets]);

  const getHistoryForAsset = (asset: Asset) => {
    const key = `${asset.category}-${asset.subCategory}-${asset.type || ''}-${asset.name}`;
    // We can re-derive this or pass the map, but filtering is fast enough for now
    return assets
      .filter(a => 
        a.category === asset.category && 
        a.subCategory === asset.subCategory && 
        a.type === asset.type &&
        a.name === asset.name
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const handleExport = () => {
    const data = assets.map(asset => ({
      '资产类别': getAssetLabel(asset.category),
      '资产子类': getAssetLabel(asset.category, asset.subCategory),
      '具体类型': getAssetLabel(asset.category, asset.subCategory, asset.type),
      '资产名称': asset.name,
      '价值 (CNY)': asset.value,
      '价值变动': asset.valueChange,
      '备注': asset.remark,
      '日期': asset.date,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Assets");
    XLSX.writeFile(wb, `家庭资产表_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {selectedAssetKey ? (
        <Card className="w-full shadow-warm border-none bg-white/80 backdrop-blur-sm animate-in slide-in-from-right-4">
          <CardHeader className="border-b border-orange-100/50 pb-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedAssetKey(null)} className="hover:bg-orange-50 text-muted-foreground">
                ← 返回总览
              </Button>
              <CardTitle className="text-xl text-foreground">
                {selectedAssetKey.split('-').pop()} <span className="text-sm font-normal text-muted-foreground">历史记录</span>
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
             <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-orange-50/50 text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4 font-medium">日期</th>
                    <th className="px-6 py-4 font-medium text-right">价值</th>
                    <th className="px-6 py-4 font-medium text-right">变动</th>
                    <th className="px-6 py-4 font-medium">备注</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {assets
                    .filter(a => `${a.category}-${a.subCategory}-${a.type || ''}-${a.name}` === selectedAssetKey)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((record) => (
                    <tr key={record.id} className="hover:bg-orange-50/30">
                      <td className="px-6 py-4 font-medium text-foreground/70">{record.date}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-foreground">{formatCurrency(record.value)}</td>
                      <td className={`px-6 py-4 text-right flex items-center justify-end gap-1 font-medium ${
                        record.valueChange > 0 ? 'text-red-500' : record.valueChange < 0 ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        {record.valueChange > 0 ? '+' : ''}{formatCurrency(record.valueChange)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{record.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full shadow-warm border-none bg-white/80 backdrop-blur-sm">
          <div className="flex items-center justify-between p-6 border-b border-orange-100/50">
            <CardTitle className="text-foreground text-xl flex items-center gap-2">
              <span>资产总览</span>
              <span className="text-sm font-normal text-muted-foreground bg-orange-50 px-2 py-0.5 rounded-full">
                共 {uniqueAssets.length} 项资产
              </span>
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleExport} className="border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800 rounded-lg">
              <Download className="w-4 h-4 mr-2" />
              导出 Excel
            </Button>
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-orange-50/50 text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4 font-medium tracking-wider">资产名称</th>
                    <th className="px-6 py-4 font-medium tracking-wider">类别</th>
                    <th className="px-6 py-4 font-medium tracking-wider text-right">当前价值</th>
                    <th className="px-6 py-4 font-medium tracking-wider text-right">最新变动</th>
                    <th className="px-6 py-4 font-medium tracking-wider text-right">更新日期</th>
                    <th className="px-6 py-4 font-medium tracking-wider text-center">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {uniqueAssets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center text-2xl">📝</div>
                          <p>还没有资产记录哦，快去“添砖加瓦”吧~</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    uniqueAssets.map((asset) => (
                      <tr key={asset.id} className="hover:bg-orange-50/30 transition-colors group cursor-pointer" onClick={() => setSelectedAssetKey(`${asset.category}-${asset.subCategory}-${asset.type || ''}-${asset.name}`)}>
                        <td className="px-6 py-4 text-foreground font-semibold text-base">
                          {asset.name}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-md bg-gray-100 text-xs text-gray-500 group-hover:bg-white transition-colors">
                            {getAssetLabel(asset.category, asset.subCategory, asset.type)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-foreground font-mono text-lg">
                          {formatCurrency(asset.value)}
                        </td>
                        <td className={`px-6 py-4 text-right font-medium ${
                          asset.valueChange > 0 ? 'text-red-500' : asset.valueChange < 0 ? 'text-green-600' : 'text-gray-400'
                        }`}>
                          <div className="flex items-center justify-end gap-1">
                            {asset.valueChange > 0 ? <ArrowUpRight className="w-4 h-4" /> : 
                             asset.valueChange < 0 ? <ArrowDownRight className="w-4 h-4" /> : 
                             <Minus className="w-4 h-4" />}
                            {formatCurrency(asset.valueChange)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground font-medium">
                          {asset.date}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`确定要删除“${asset.name}”及其所有历史记录吗？`)) {
                                  onDeleteAsset(asset);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                              <ChevronRight className="w-5 h-5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
