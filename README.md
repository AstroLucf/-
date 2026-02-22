# 家庭资产登记系统 (Family Asset Manager)

一个专为家庭打造的温馨资产管理工具，帮助您记录、追踪和分析家庭财富的积累过程。

## 🌟 核心功能

*   **添砖加瓦 (Asset Entry)**
    *   极简录入流程：只需选择资产类型 -> 输入名称 -> 更新价值。
    *   智能识别：自动识别已有资产，支持“更新价值”或“增殖资产”两种模式。
    *   分类管理：涵盖流动资产、金融资产、实物资产和保险权益四大类。

*   **资产总览 (Asset Portfolio)**
    *   自动合并：同名资产自动归并，仅显示最新状态。
    *   历史回溯：点击任意资产可查看完整的历史价值变更记录。
    *   数据导出：支持一键导出 Excel 报表。

*   **财富仪表盘 (Dashboard)**
    *   **资产分布图**：直观展示各类资产占比。
    *   **财富走势图**：自动生成家庭净值增长曲线。

## 🎨 UI 设计特色

*   **温馨风格**：采用暖橙色与奶油米白配色，营造“家”的温馨感。
*   **五行旺运**：基于命理学建议，主色调（火/橙）助旺事业，辅助色（土/金）稳固财运。
*   **极致交互**：全站使用圆角设计、毛玻璃效果及平滑动画。

## 🛠 技术栈

*   **前端框架**: React + TypeScript + Vite
*   **UI 库**: Tailwind CSS + Radix UI
*   **图表库**: Recharts
*   **工具库**: XLSX (Excel导出), Lucide React (图标)

## 🚀 部署指南 (Netlify)

本项目已针对 Netlify 部署进行优化。

### 1. 准备工作
确保您已安装 Node.js (推荐 v18+)。

### 2. 构建命令
在 Netlify 的部署配置中，请使用以下设置：

*   **Build command**: `npm run build`
*   **Publish directory**: `dist`

### 3. 环境变量
目前项目纯前端运行，数据存储在本地浏览器 (LocalStorage)，无需配置后端 API 环境变量。

### 4. 本地预览
```bash
npm install
npm run dev
```

## 📄 目录结构

```
family-asset-manager/
├── src/
│   ├── components/      # UI 组件 (AssetForm, AssetList, Dashboard, etc.)
│   ├── utils/           # 工具函数 (assets.ts)
│   ├── App.tsx          # 主应用逻辑
│   └── main.tsx         # 入口文件
├── public/              # 静态资源
├── index.html           # HTML 模板
├── package.json         # 项目依赖
├── tsconfig.json        # TypeScript 配置
└── vite.config.ts       # Vite 配置
```

---
*用心经营每一份幸福*
