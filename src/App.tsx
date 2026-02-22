import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AssetForm } from '@/components/AssetForm';
import { AssetList } from '@/components/AssetList';
import { Dashboard } from '@/components/Dashboard';
import type { Asset } from '@/utils/assets';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, Wallet, HeartHandshake, PlusCircle, List, LayoutDashboard } from 'lucide-react';
import './App.css';

function NavLink({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium ${
        isActive 
          ? 'bg-primary text-white shadow-lg shadow-orange-200' 
          : 'text-muted-foreground hover:bg-orange-50 hover:text-orange-700'
      }`}
    >
      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : ''}`} />
      {label}
    </Link>
  );
}

function AppContent() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Load assets from local storage on mount
  useEffect(() => {
    const savedAssets = localStorage.getItem('family-assets');
    if (savedAssets) {
      try {
        setAssets(JSON.parse(savedAssets));
      } catch (e) {
        console.error("Failed to parse assets from local storage", e);
      }
    }

    // Monthly prompts - 温馨版提示文案
    const today = new Date();
    const day = today.getDate();
    
    if (day === 1) {
      setNotification("新的一月开始啦，记得核对一下上个月的小金库哦~ 📝");
    } else if (day === 15) {
      setNotification("月中啦，最近有没有新的收入呢？记得记上一笔~ 💰");
    } else if (day === 28) {
      setNotification("月末啦，来看看这个月的理财成绩单吧！📊");
    }
  }, []);

  const handleAddAsset = (newAssetData: Omit<Asset, 'id' | 'valueChange'>, mode: 'update' | 'increment') => {
    const previousEntries = assets
      .filter(a => a.name === newAssetData.name && a.category === newAssetData.category)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let valueChange = 0;
    let lastValue = undefined;
    let finalValue = newAssetData.value;

    if (previousEntries.length > 0) {
      lastValue = previousEntries[0].value;
      if (mode === 'increment') {
        // Increment mode: Add input value to existing value
        finalValue = lastValue + newAssetData.value;
        valueChange = newAssetData.value; // The change IS the input value
      } else {
        // Update mode: Input value IS the new total value
        valueChange = newAssetData.value - lastValue;
      }
    } else {
        // New asset, increment mode acts same as update (just setting value)
        valueChange = newAssetData.value;
    }

    const newAsset: Asset = {
      ...newAssetData,
      id: crypto.randomUUID(),
      value: finalValue, // Use calculated final value
      valueChange,
      lastValue
    };

    const updatedAssets = [...assets, newAsset];
    setAssets(updatedAssets);
    localStorage.setItem('family-assets', JSON.stringify(updatedAssets));
    
    // Optional: Navigate to list or show success toast (Simple alert for now)
    // alert("存入成功！"); 
  };

  const handleDeleteAsset = (assetToDelete: Asset) => {
    // Delete all history records for this specific asset (Category + SubCategory + Name + Type)
    const updatedAssets = assets.filter(a => 
      !(a.category === assetToDelete.category && 
        a.subCategory === assetToDelete.subCategory && 
        a.name === assetToDelete.name &&
        a.type === assetToDelete.type)
    );
    
    setAssets(updatedAssets);
    localStorage.setItem('family-assets', JSON.stringify(updatedAssets));
  };

  // Calculate distinct latest assets total value
  const uniqueAssets = new Map<string, Asset>();
  assets.forEach(asset => {
    const key = `${asset.category}-${asset.subCategory}-${asset.name}`;
    const existing = uniqueAssets.get(key);
    if (!existing || new Date(asset.date) > new Date(existing.date)) {
      uniqueAssets.set(key, asset);
    }
  });
  
  const currentTotal = Array.from(uniqueAssets.values()).reduce((sum, a) => sum + a.value, 0);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans selection:bg-orange-100">
      <div className="container mx-auto p-4 max-w-6xl space-y-8 pt-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-orange-100 pb-8">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl shadow-sm border border-orange-100">
              <HeartHandshake className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground/90">
                陆承斐和晏子依的小金库
              </h1>
              <p className="text-muted-foreground mt-1.5 text-base flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
                用心经营每一份幸福
              </p>
            </div>
          </div>
          
          <div className="flex flex-col items-end bg-white/60 p-4 rounded-2xl border border-white shadow-sm backdrop-blur-sm">
             <span className="text-sm text-muted-foreground font-medium mb-1">当前家庭总资产</span>
             <span className="text-4xl font-bold text-primary font-mono tracking-tight">
               {new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(currentTotal)}
             </span>
          </div>
        </header>

        {/* Navigation Bar */}
        <nav className="flex justify-center mb-8">
          <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl border border-orange-100/50 shadow-sm flex gap-2">
            <NavLink to="/" icon={PlusCircle} label="添砖加瓦" />
            <NavLink to="/list" icon={List} label="资产总览" />
            <NavLink to="/dashboard" icon={LayoutDashboard} label="财富仪表盘" />
          </div>
        </nav>
        
        {/* Notification Area */}
        {notification && (
          <Card className="bg-orange-50/50 border-orange-100 shadow-sm mb-6 animate-in slide-in-from-top-4 max-w-3xl mx-auto">
            <CardContent className="flex items-center p-4 text-orange-800 justify-center">
              <div className="p-2 bg-orange-100 rounded-full mr-3">
                <Bell className="w-4 h-4 text-orange-600" />
              </div>
              <span className="font-medium">{notification}</span>
            </CardContent>
          </Card>
        )}

        {/* Main Content Area */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Routes>
            <Route path="/" element={
              <div className="max-w-3xl mx-auto">
                <AssetForm onAddAsset={handleAddAsset} existingAssets={assets} />
              </div>
            } />
            <Route path="/list" element={
              <div className="max-w-5xl mx-auto">
                <AssetList assets={assets} onDeleteAsset={handleDeleteAsset} />
              </div>
            } />
            <Route path="/dashboard" element={
              <div className="max-w-5xl mx-auto">
                <Dashboard assets={assets} />
              </div>
            } />
          </Routes>
        </div>

      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
