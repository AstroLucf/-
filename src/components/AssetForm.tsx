import { useState, useEffect } from 'react';
import { ASSET_CATEGORIES, formatCurrency, getAssetLabel } from '@/utils/assets';
import type { Asset, AssetCategory } from '@/utils/assets';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Plus, Heart, Calendar, Wallet, Tag } from 'lucide-react';

interface AssetFormProps {
  onAddAsset: (asset: Omit<Asset, 'id' | 'valueChange'>, mode: 'update' | 'increment') => void;
  existingAssets: Asset[];
}

interface FlattenedAssetType {
  value: string; // unique identifier combination
  label: string;
  fullLabel: string;
  category: AssetCategory;
  subCategory: string;
  type?: string;
}

export function AssetForm({ onAddAsset, existingAssets }: AssetFormProps) {
  // Flatten asset types for the single select
  const [assetTypes, setAssetTypes] = useState<FlattenedAssetType[]>([]);
  const [selectedTypeKey, setSelectedTypeKey] = useState<string>('');

  const [category, setCategory] = useState<AssetCategory | ''>('');
  const [subCategory, setSubCategory] = useState<string>('');
  const [type, setType] = useState<string>('');
  
  const [name, setName] = useState('');
  const [value, setValue] = useState<string>('');
  const [remark, setRemark] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [valueChange, setValueChange] = useState<number>(0);
  
  const [lastRecord, setLastRecord] = useState<{ value: number; date: string } | null>(null);
  const [suggestedNames, setSuggestedNames] = useState<string[]>([]);
  
  // New fields for enrichment
  const [tags, setTags] = useState<string>(''); // Comma separated tags
  const [owner, setOwner] = useState<string>('共同'); // Owner: 共同, 陆承斐, 晏子依

  // Initialize flattened types
  useEffect(() => {
    const types: FlattenedAssetType[] = [];
    ASSET_CATEGORIES.forEach(cat => {
      if (cat.subCategories) {
        cat.subCategories.forEach(sub => {
          if (sub.subTypes && sub.subTypes.length > 0) {
            sub.subTypes.forEach(t => {
              types.push({
                value: `${cat.id}|${sub.id}|${t.id}`,
                label: t.label,
                fullLabel: `${t.label} (${cat.label} - ${sub.label})`,
                category: cat.id,
                subCategory: sub.id,
                type: t.id
              });
            });
          } else {
            types.push({
              value: `${cat.id}|${sub.id}`,
                label: sub.label,
                fullLabel: `${sub.label} (${cat.label})`,
                category: cat.id,
              subCategory: sub.id
            });
          }
        });
      }
    });
    setAssetTypes(types);
  }, []);

  // Handle Type Selection
  const handleTypeChange = (key: string) => {
    setSelectedTypeKey(key);
    const selected = assetTypes.find(t => t.value === key);
    if (selected) {
      setCategory(selected.category);
      setSubCategory(selected.subCategory);
      setType(selected.type || '');
      
      // Filter existing names for this type
      const names = Array.from(new Set(
        existingAssets
          .filter(a => 
            a.category === selected.category && 
            a.subCategory === selected.subCategory && 
            (selected.type ? a.type === selected.type : true)
          )
          .map(a => a.name)
      ));
      setSuggestedNames(names);
    } else {
      setCategory('');
      setSubCategory('');
      setType('');
      setSuggestedNames([]);
    }
    // Reset fields dependent on type
    setName('');
    setLastRecord(null);
    setValueChange(0);
    setValue('');
  };

  // Handle Name Change & Last Record Lookup
  useEffect(() => {
    if (!name || !category || !subCategory) {
      setLastRecord(null);
      setValueChange(0);
      return;
    }

    const previousEntries = existingAssets
      .filter(a => 
        a.name === name && 
        a.category === category && 
        a.subCategory === subCategory &&
        (type ? a.type === type : true)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (previousEntries.length > 0) {
      setLastRecord({
        value: previousEntries[0].value,
        date: previousEntries[0].date
      });
      
      if (value) {
        const currentVal = parseFloat(value);
        if (!isNaN(currentVal)) {
          setValueChange(currentVal - previousEntries[0].value);
        }
      }
      
      // Pre-fill owner/remark if available from last record (optional, maybe better not to overwrite if user typed)
      if (!remark && previousEntries[0].remark) {
         // Maybe don't auto-fill remark as it changes often
      }
    } else {
      setLastRecord(null);
      if (value) {
         setValueChange(0);
      }
    }
  }, [name, category, subCategory, type, existingAssets, value]);


  const handleSubmit = (mode: 'update' | 'increment') => {
    if (!name || !value || !category) return;

    // Append owner to remark if not empty
    const finalRemark = owner !== '共同' ? `[${owner}] ${remark}` : remark;

    onAddAsset({
      category,
      subCategory,
      type,
      name,
      value: parseFloat(value),
      remark: finalRemark,
      date,
    }, mode);

    setValue('');
    setRemark('');
    // setName(''); // Keep name for continuous entry? No, reset for fresh start usually better in this flow.
    setName(''); 
  };

  const isRisky = category === 'financial' && subCategory === 'risky';

  return (
    <Card className="w-full shadow-warm border-none bg-white/80 backdrop-blur-sm max-w-2xl mx-auto">
      <CardHeader className="border-b border-orange-100/50 pb-6">
        <CardTitle className="flex items-center gap-3 text-primary text-2xl justify-center">
          <div className="bg-primary/10 p-3 rounded-full">
            <Plus className="w-6 h-6" />
          </div>
          <span>添砖加瓦</span>
        </CardTitle>
        <p className="text-center text-muted-foreground mt-2">记录每一笔财富的积累，积少成多，聚沙成塔</p>
      </CardHeader>
      <CardContent className="pt-8 px-8 pb-8">
        <form className="space-y-8">
          
          {/* 1. Asset Type Selection */}
          <div className="space-y-4">
            <Label htmlFor="assetType" className="text-lg font-medium text-foreground flex items-center gap-2">
              资产类型选择
            </Label>
            <Select
              value={selectedTypeKey}
              onValueChange={(value) => handleTypeChange(value)}
              required
            >
              <SelectTrigger className="w-full text-lg py-3 h-14 bg-orange-50/30 border-orange-100 focus:border-primary focus:ring-primary/30 text-foreground rounded-xl transition-all hover:bg-orange-50/50">
                <SelectValue placeholder="-- 请选择资产类型 --" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>流动资产</SelectLabel>
                  {assetTypes.filter(t => t.category === 'current').map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>金融资产</SelectLabel>
                  {assetTypes.filter(t => t.category === 'financial').map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>实物资产</SelectLabel>
                  {assetTypes.filter(t => t.category === 'physical').map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>保险权益</SelectLabel>
                  {assetTypes.filter(t => t.category === 'insurance').map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {category && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-orange-50/50 p-3 rounded-lg border border-orange-100/50 animate-in fade-in slide-in-from-top-1">
                <Tag className="w-4 h-4 text-primary" />
                <span>已选分类:</span>
                <span className="font-medium text-foreground">{assetTypes.find(t => t.value === selectedTypeKey)?.fullLabel}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* 2. Name Input */}
            <div className="space-y-4 relative">
              <Label htmlFor="name" className="text-lg font-medium text-foreground flex items-center gap-2">
                给它起个名
              </Label>
              <div className="relative">
                <Input
                  id="name"
                  list="asset-names"
                  placeholder="例如：招商工资卡"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 bg-white border-orange-100 focus:border-primary focus:ring-primary/30 text-foreground placeholder:text-muted-foreground/50 rounded-xl shadow-sm pl-4"
                  required
                  disabled={!selectedTypeKey}
                />
                <datalist id="asset-names">
                  {suggestedNames.map((n, i) => (
                    <option key={i} value={n} />
                  ))}
                </datalist>
                {!selectedTypeKey && <div className="absolute inset-0 bg-white/60 cursor-not-allowed rounded-xl" />}
              </div>
            </div>

            {/* 3. Value Input */}
            <div className="space-y-4">
              <Label htmlFor="value" className="text-lg font-medium text-foreground flex items-center gap-2">
                当前价值 (¥)
              </Label>
              <div className="relative">
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="h-12 text-xl font-bold font-mono bg-white border-orange-100 focus:border-primary focus:ring-primary/30 text-primary placeholder:text-muted-foreground/30 rounded-xl shadow-sm pl-4"
                  required
                  disabled={!name}
                />
                 {/* Last Record Display */}
                {lastRecord && (
                  <div className="absolute right-0 top-0 h-full flex items-center pr-3 pointer-events-none">
                    <div className="text-xs text-right bg-orange-50/80 pl-3 py-1 rounded-l-lg backdrop-blur-sm text-orange-800/60 border-l border-orange-100">
                      <div>上次: {formatCurrency(lastRecord.value)}</div>
                      <div className="scale-90 origin-right opacity-70">{lastRecord.date}</div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Value Change Indicator */}
              {lastRecord && value && (
                <div className={`text-sm flex items-center gap-1 font-medium ${valueChange >= 0 ? 'text-red-500' : 'text-green-600'} bg-white/50 w-fit px-3 py-1 rounded-full border border-orange-100/50`}>
                  <span>{valueChange > 0 ? '🎉 增加:' : '📉 减少:'}</span>
                  <span className="font-bold">{formatCurrency(Math.abs(valueChange))}</span>
                </div>
              )}
            </div>
          </div>

          {/* 4. Enriched Details */}
          <div className="bg-orange-50/30 p-6 rounded-2xl border border-orange-100/50 space-y-6">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Wallet className="w-4 h-4 text-orange-500" />
              更多细节 (选填)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="date" className="text-foreground text-sm">记录日期</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-white border-orange-100 focus:border-primary focus:ring-primary/30 text-foreground rounded-xl pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="remark" className="text-foreground text-sm">小备注</Label>
              <Input
                id="remark"
                placeholder="例如：发年终奖啦~"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                className="bg-white border-orange-100 focus:border-primary focus:ring-primary/30 text-foreground placeholder:text-muted-foreground/50 rounded-xl"
              />
            </div>
          </div>

          {isRisky && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3 text-orange-700 text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0 text-orange-500" />
              <p>投资有风险，入市需谨慎。加密货币资产由交易所托管，记得注意平台风险哦。</p>
            </div>
          )}

          <div className="flex gap-4">
            <Button 
              type="button" 
              onClick={() => handleSubmit('update')}
              className="flex-1 h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all rounded-2xl flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0" 
              disabled={!selectedTypeKey || !name || !value}
            >
              <Heart className="w-5 h-5 fill-current" />
              更新资产
            </Button>
            
            <Button 
              type="button" 
              onClick={() => handleSubmit('increment')}
              className="flex-1 h-14 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200 hover:shadow-green-300 transition-all rounded-2xl flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0" 
              disabled={!selectedTypeKey || !name || !value}
            >
              <Plus className="w-5 h-5" />
              增殖资产
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
