
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type AssetCategory = 'current' | 'financial' | 'physical' | 'insurance';

export interface AssetTypeConfig {
  id: string;
  label: string;
  subTypes?: AssetTypeConfig[];
}

export interface AssetCategoryConfig {
  id: AssetCategory;
  label: string;
  subCategories?: AssetTypeConfig[];
}

export const ASSET_CATEGORIES: AssetCategoryConfig[] = [
  {
    id: 'current',
    label: '流动资产',
    subCategories: [
      { id: 'cash', label: '现金' },
      { id: 'demand_deposit', label: '活期存款' },
      { id: 'money_fund', label: '货币基金' },
      { id: 'time_deposit', label: '3个月内到期的定期存款' },
      { id: 'short_term_wealth', label: '短期理财产品' },
    ]
  },
  {
    id: 'financial',
    label: '金融资产',
    subCategories: [
      {
        id: 'conservative',
        label: '稳健型',
        subTypes: [
          { id: 'bank_wealth', label: '银行理财' },
          { id: 'bond', label: '债券' },
          { id: 'government_bond', label: '国债' },
        ]
      },
      {
        id: 'risky',
        label: '风险型',
        subTypes: [
          { id: 'stock', label: '股票' },
          { id: 'fund', label: '基金' },
          { id: 'futures', label: '期货' },
          { id: 'forex', label: '外汇' },
          { id: 'crypto', label: '加密货币(中心化钱包)' },
        ]
      },
    ]
  },
  {
    id: 'physical',
    label: '实物资产',
    subCategories: [
      {
        id: 'real_estate',
        label: '不动产',
        subTypes: [
          { id: 'self_occupied', label: '自住房产' },
          { id: 'investment_property', label: '投资性房产' },
        ]
      },
      {
        id: 'vehicle',
        label: '交通工具',
        subTypes: [
          { id: 'car', label: '私家车' },
          { id: 'motorcycle', label: '摩托车' },
        ]
      },
      {
        id: 'furniture_appliance',
        label: '家具家电',
        subTypes: [
          { id: 'furniture', label: '家具' },
          { id: 'appliance', label: '家电' },
          { id: 'electronics', label: '电子产品' },
        ]
      },
      {
        id: 'collectibles',
        label: '收藏品',
        subTypes: [
          { id: 'jewelry', label: '珠宝' },
          { id: 'art', label: '艺术品' },
          { id: 'antique', label: '古董' },
        ]
      },
    ]
  },
  {
    id: 'insurance',
    label: '保险权益',
    subCategories: [
      {
        id: 'life_insurance',
        label: '人寿保险',
        subTypes: [
          { id: 'whole_life', label: '终身寿险' },
          { id: 'endowment', label: '两全保险' },
        ]
      },
      {
        id: 'health_insurance',
        label: '健康保险',
        subTypes: [
          { id: 'critical_illness', label: '重疾险' },
          { id: 'medical', label: '医疗险' },
        ]
      },
      {
        id: 'property_insurance',
        label: '财产保险',
        subTypes: [
          { id: 'car_insurance', label: '车险' },
          { id: 'home_insurance', label: '房屋保险' },
        ]
      },
    ]
  }
];

export interface Asset {
  id: string;
  category: AssetCategory;
  subCategory: string; // e.g., 'conservative', 'risky', 'real_estate'
  type?: string; // e.g., 'stock', 'fund' (optional, mainly for Financial/Physical sub-types)
  name: string;
  value: number;
  lastValue?: number; // Previous month's value
  valueChange: number; // value - lastValue
  remark: string;
  date: string; // ISO string YYYY-MM-DD
}

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const getAssetLabel = (category: string, subCategory?: string, type?: string) => {
  const cat = ASSET_CATEGORIES.find(c => c.id === category);
  if (!cat) return category;
  
  let label = cat.label;
  
  if (subCategory) {
    const sub = cat.subCategories?.find(s => s.id === subCategory);
    if (sub) {
      label += ` > ${sub.label}`;
      if (type && sub.subTypes) {
        const t = sub.subTypes.find(t => t.id === type);
        if (t) {
          label += ` > ${t.label}`;
        }
      }
    }
  }
  
  return label;
};
