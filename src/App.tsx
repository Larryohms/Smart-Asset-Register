/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Search, 
  Menu, 
  Plus, 
  LayoutGrid, 
  CheckCircle2, 
  AlertTriangle, 
  DollarSign, 
  Laptop, 
  Building2, 
  Settings, 
  Car, 
  FileText, 
  MapPin, 
  Bell, 
  MoreHorizontal, 
  X, 
  ChevronRight, 
  ChevronLeft,
  Trash2, 
  Edit3, 
  Download, 
  Printer,
  Eye,
  Calendar,
  Clock,
  User,
  Hash,
  Info,
  ChevronDown,
  Sun,
  Moon,
  QrCode,
  History,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface HistoryEntry {
  id: string;
  timestamp: string;
  action: 'Created' | 'Updated' | 'Checked Out' | 'Checked In' | 'Status Change' | 'Location Change' | 'Maintenance';
  user: string;
  details: string;
}

interface Asset {
  id: string;
  name: string;
  category: string;
  location: string;
  serial: string;
  assigned: string;
  purchaseDate: string;
  cost: number;
  status: 'Active' | 'Under Repair' | 'Disposed' | 'Missing';
  condition: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  warranty: string;
  lastMaint: string;
  nextMaint: string;
  supplier: string;
  notes: string;
  history: HistoryEntry[];
  lastCheckedOut?: string;
  lastCheckedIn?: string;
}

type View = 'dashboard' | 'assets' | 'staff';

// --- Constants ---
const CATEGORIES = [
  { name: 'IT & Technology', icon: Laptop, symbol: '💻', color: 'text-indigo-600' },
  { name: 'Office & Facilities', icon: Building2, symbol: '🏢', color: 'text-blue-600' },
  { name: 'Field Equipment', icon: Settings, symbol: '⚙️', color: 'text-emerald-600' },
  { name: 'Vehicles', icon: Car, symbol: '🚗', color: 'text-amber-600' },
  { name: 'Intangible Assets', icon: FileText, symbol: '📄', color: 'text-slate-600' },
];

const LOCATIONS = ['Abuja', 'Glasgow', 'Field'];
const STATUSES = ['Active', 'Under Repair', 'Disposed', 'Missing'];
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor'];

const INITIAL_ASSETS: Asset[] = [
  { id:'VGA-0001', name:'Dell Latitude 5520 Laptop', category:'IT & Technology', location:'Abuja', serial:'DL-552-ABJ-01', assigned:'Paul Tom', purchaseDate:'2023-03-15', cost:1200, status:'Active', condition:'Good', warranty:'2026-03-15', lastMaint:'2024-09-01', nextMaint:'2025-03-01', supplier:'Zinox Technologies', notes:'Primary laptop for MD.', history: [{ id: 'h1', timestamp: '2023-03-15T10:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0002', name:'HP LaserJet Pro Printer', category:'IT & Technology', location:'Abuja', serial:'HP-LJP-ABJ-01', assigned:'Sandra Okoro', purchaseDate:'2022-06-10', cost:450, status:'Under Repair', condition:'Fair', warranty:'2024-06-10', lastMaint:'2024-01-15', nextMaint:'2025-01-15', supplier:'HP Nigeria', notes:'Paper feed issue.', history: [{ id: 'h2', timestamp: '2022-06-10T09:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0003', name:'Cisco Catalyst 2960 Switch', category:'IT & Technology', location:'Abuja', serial:'CC-2960-ABJ', assigned:'IT Department', purchaseDate:'2021-11-01', cost:800, status:'Active', condition:'Excellent', warranty:'2026-11-01', lastMaint:'2025-01-10', nextMaint:'2025-07-10', supplier:'Cisco', notes:'Core network switch.', history: [{ id: 'h3', timestamp: '2021-11-01T08:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0004', name:'MacBook Pro M2', category:'IT & Technology', location:'Glasgow', serial:'MB-M2-GLA-01', assigned:'Steve Gardyne', purchaseDate:'2023-09-20', cost:2200, status:'Active', condition:'Excellent', warranty:'2026-09-20', lastMaint:'2024-09-20', nextMaint:'2025-09-20', supplier:'Apple UK', notes:'JV Director machine.', history: [{ id: 'h4', timestamp: '2023-09-20T11:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0005', name:'Toyota Land Cruiser 200', category:'Vehicles', location:'Abuja', serial:'ABJ-412-KJA', assigned:'Field Operations', purchaseDate:'2020-01-05', cost:75000, status:'Active', condition:'Good', warranty:'2023-01-05', lastMaint:'2025-01-20', nextMaint:'2025-07-20', supplier:'Elizade Motors', notes:'Field operations vehicle.', history: [{ id: 'h5', timestamp: '2020-01-05T07:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0006', name:'Ford Transit Van', category:'Vehicles', location:'Glasgow', serial:'GLA-TR-2020', assigned:'Logistics', purchaseDate:'2020-08-12', cost:35000, status:'Active', condition:'Good', warranty:'2023-08-12', lastMaint:'2024-12-01', nextMaint:'2025-06-01', supplier:'Ford UK', notes:'UK office logistics.', history: [{ id: 'h6', timestamp: '2020-08-12T12:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0007', name:'Flammable Gas Detector', category:'Field Equipment', location:'Field', serial:'FGD-PORT-01', assigned:'Safety Officer', purchaseDate:'2022-04-18', cost:2500, status:'Active', condition:'Good', warranty:'2025-04-18', lastMaint:'2024-10-01', nextMaint:'2025-04-01', supplier:'Drager Nigeria', notes:'Calibration every 6 months.', history: [{ id: 'h7', timestamp: '2022-04-18T14:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0008', name:'PPE Kit — Full Set x10', category:'Field Equipment', location:'Field', serial:'PPE-FULL-010', assigned:'Field Team', purchaseDate:'2024-02-01', cost:3000, status:'Active', condition:'Excellent', warranty:'', lastMaint:'', nextMaint:'2025-08-01', supplier:'Safety Plus Ltd', notes:'10 full PPE kits.', history: [{ id: 'h8', timestamp: '2024-02-01T15:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0009', name:'Office Generator (20KVA)', category:'Office & Facilities', location:'Abuja', serial:'GEN-20KVA-ABJ', assigned:'Facilities', purchaseDate:'2021-05-20', cost:8000, status:'Active', condition:'Fair', warranty:'2024-05-20', lastMaint:'2024-11-15', nextMaint:'2025-05-15', supplier:'Mikano International', notes:'Serviced every 6 months.', history: [{ id: 'h9', timestamp: '2021-05-20T16:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0010', name:'Conference Room Projector', category:'Office & Facilities', location:'Abuja', serial:'PROJ-CONF-01', assigned:'Admin', purchaseDate:'2022-07-30', cost:900, status:'Active', condition:'Good', warranty:'2025-07-30', lastMaint:'', nextMaint:'2025-06-01', supplier:'Sony Nigeria', notes:'4K laser projector.', history: [{ id: 'h10', timestamp: '2022-07-30T10:30:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0011', name:'energy-vg.com Domain License', category:'Intangible Assets', location:'Abuja', serial:'DOMAIN-VGE-01', assigned:'IT Department', purchaseDate:'2024-01-01', cost:50, status:'Active', condition:'Excellent', warranty:'', lastMaint:'', nextMaint:'2026-01-01', supplier:'GoDaddy', notes:'Annual renewal Jan 2026.', history: [{ id: 'h11', timestamp: '2024-01-01T00:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
  { id:'VGA-0012', name:'Microsoft 365 — 10 Seats', category:'Intangible Assets', location:'Abuja', serial:'MS365-VGE-10', assigned:'All Staff', purchaseDate:'2024-06-01', cost:1800, status:'Active', condition:'Excellent', warranty:'', lastMaint:'', nextMaint:'2025-06-01', supplier:'Microsoft', notes:'Annual subscription.', history: [{ id: 'h12', timestamp: '2024-06-01T09:00:00Z', action: 'Created', user: 'Admin', details: 'Initial registration' }] },
];

// --- Helper Functions ---
const NGN_TO_GBP = 0.0005; // 1 GBP = 2000 NGN

const fmtMoney = (n: number) => {
  if (n >= 1e6) return '₦' + (n/1e6).toFixed(1) + 'M';
  if (n >= 1000) return '₦' + (n/1000).toFixed(1) + 'K';
  return '₦' + Math.round(n).toLocaleString();
};

const fmtGBP = (n: number) => {
  const gbp = n * NGN_TO_GBP;
  if (gbp >= 1e6) return '£' + (gbp/1e6).toFixed(1) + 'M';
  if (gbp >= 1000) return '£' + (gbp/1000).toFixed(1) + 'K';
  if (gbp < 1 && gbp > 0) return '£' + gbp.toFixed(2);
  return '£' + Math.round(gbp).toLocaleString();
};

const calcVal = (cost: number, pd: string) => {
  if (!cost || !pd) return cost || 0;
  const yrs = (Date.now() - new Date(pd).getTime()) / (1000*60*60*24*365);
  return Math.max(cost * Math.pow(0.85, yrs), cost * 0.1);
};

const daysUntil = (d: string) => {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
};

const fmtDate = (d: string) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
};

const depPct = (cost: number, pd: string) => {
  if (!cost || !pd) return 100;
  const val = calcVal(cost, pd);
  return Math.round((val / cost) * 100);
};

// --- Main App ---
export default function App() {
  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem('vg_assets');
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });
  const [view, setView] = useState<View>('dashboard');
  const [viewHistory, setViewHistory] = useState<View[]>([]);

  const navigateTo = (newView: View) => {
    if (newView !== view) {
      setViewHistory(prev => [...prev, view]);
      setView(newView);
    }
  };

  const goBack = () => {
    if (viewHistory.length > 0) {
      const prevView = viewHistory[viewHistory.length - 1];
      setViewHistory(prev => prev.slice(0, -1));
      setView(prevView);
    } else {
      setView('dashboard');
    }
  };
  const [staffSearch, setStaffSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChip, setFilterChip] = useState('all');
  const [locFilter, setLocFilter] = useState('all');
  const [sort, setSort] = useState<'default' | 'value-desc' | 'name-asc'>('default');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [editingAsset, setEditingAsset] = useState<Partial<Asset> | null>(null);
  const [checkoutPerson, setCheckoutPerson] = useState('');
  const [detailTab, setDetailTab] = useState<'details' | 'history' | 'qr'>('details');
  const [toast, setToast] = useState<{ msg: string; type?: 'error' } | null>(null);
  const [displayCount, setDisplayCount] = useState(12);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('vg_theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    localStorage.setItem('vg_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('vg_assets', JSON.stringify(assets));
  }, [assets]);

  const showToast = (msg: string, type?: 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredAssets = useMemo(() => {
    let result = assets.filter(a => {
      const locOk = locFilter === 'all' || a.location === locFilter;
      let chipOk = true;
      if (filterChip === 'all') chipOk = true;
      else if (filterChip === 'alerts') {
        const d = daysUntil(a.nextMaint);
        const w = daysUntil(a.warranty);
        chipOk = (d !== null && d <= 30) || (w !== null && w > 0 && w <= 60) || a.status === 'Under Repair' || a.status === 'Missing';
      }
      else if (filterChip === 'status:Attention') chipOk = a.status === 'Under Repair' || a.status === 'Missing';
      else if (filterChip.startsWith('status:')) chipOk = a.status === filterChip.slice(7);
      else if (filterChip.startsWith('loc:')) chipOk = a.location === filterChip.slice(4);
      else chipOk = a.category === filterChip;

      const search = searchQuery.toLowerCase();
      const searchOk = !search || 
        a.name.toLowerCase().includes(search) || 
        a.id.toLowerCase().includes(search) || 
        (a.assigned || '').toLowerCase().includes(search);

      return locOk && chipOk && searchOk;
    });

    if (sort === 'value-desc') {
      result = [...result].sort((a, b) => calcVal(b.cost, b.purchaseDate) - calcVal(a.cost, a.purchaseDate));
    } else if (sort === 'name-asc') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [assets, locFilter, filterChip, searchQuery, sort]);

  const stats = useMemo(() => {
    const base = locFilter === 'all' ? assets : assets.filter(a => a.location === locFilter);
    const total = base.length;
    const active = base.filter(a => a.status === 'Active').length;
    const attention = base.filter(a => a.status === 'Under Repair' || a.status === 'Missing').length;
    const value = base.reduce((s, a) => s + calcVal(a.cost, a.purchaseDate), 0);
    return { total, active, attention, value };
  }, [assets, locFilter]);

  const alerts = useMemo(() => {
    const base = locFilter === 'all' ? assets : assets.filter(a => a.location === locFilter);
    return base.map(a => {
      const d = daysUntil(a.nextMaint);
      if (d !== null && d <= 0) return { a, type: 'urgent', msg: 'Maintenance overdue', days: d };
      if (d !== null && d <= 30) return { a, type: 'warning', msg: `Due in ${d} days`, days: d };
      const w = daysUntil(a.warranty);
      if (w !== null && w > 0 && w <= 60) return { a, type: 'info', msg: `Warranty expires in ${w}d`, days: w };
      return null;
    }).filter(Boolean).sort((a, b) => a!.days - b!.days);
  }, [assets, locFilter]);

  const staffList = useMemo(() => {
    const map: Record<string, { name: string; count: number; assets: Asset[] }> = {};
    assets.forEach(a => {
      const name = a.assigned || 'Unassigned';
      if (!map[name]) map[name] = { name, count: 0, assets: [] };
      map[name].count++;
      map[name].assets.push(a);
    });
    let list = Object.values(map).sort((a, b) => b.count - a.count);
    if (staffSearch) {
      list = list.filter(s => s.name.toLowerCase().includes(staffSearch.toLowerCase()));
    }
    return list;
  }, [assets, staffSearch]);

  const handleAddAsset = () => {
    setEditingAsset({
      status: 'Active',
      condition: 'Good',
      category: '',
      location: '',
      cost: 0
    });
    setIsAddModalOpen(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setIsAddModalOpen(true);
    setIsDetailModalOpen(false);
  };

  const handleDeleteAsset = (id: string) => {
    setAssetToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (assetToDelete) {
      setAssets(prev => prev.filter(a => a.id !== assetToDelete));
      showToast('Asset deleted', 'error');
      setIsDeleteModalOpen(false);
      setAssetToDelete(null);
    }
  };

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset?.name || !editingAsset?.category || !editingAsset?.location) {
      showToast('Name, Category & Location are required', 'error');
      return;
    }

    const timestamp = new Date().toISOString();
    const user = 'Admin';

    if (editingAsset.id) {
      const original = assets.find(a => a.id === editingAsset.id);
      const changes: string[] = [];
      if (original) {
        if (original.status !== editingAsset.status) changes.push(`Status: ${original.status} → ${editingAsset.status}`);
        if (original.location !== editingAsset.location) changes.push(`Location: ${original.location} → ${editingAsset.location}`);
        if (original.assigned !== editingAsset.assigned) changes.push(`Assigned: ${original.assigned || 'None'} → ${editingAsset.assigned || 'None'}`);
      }

      const newHistory: HistoryEntry = {
        id: `h-${Date.now()}`,
        timestamp,
        action: 'Updated',
        user,
        details: changes.length > 0 ? `Modified: ${changes.join(', ')}` : 'General update'
      };

      setAssets(prev => prev.map(a => a.id === editingAsset.id ? { 
        ...(editingAsset as Asset), 
        history: [newHistory, ...(a.history || [])] 
      } : a));
      showToast('Asset updated successfully');
    } else {
      const newId = `VGA-${String(Math.max(0, ...assets.map(a => parseInt(a.id.split('-')[1]))) + 1).padStart(4, '0')}`;
      const initialHistory: HistoryEntry = {
        id: `h-${Date.now()}`,
        timestamp,
        action: 'Created',
        user,
        details: 'Initial registration'
      };
      setAssets(prev => [...prev, { 
        ...editingAsset, 
        id: newId, 
        history: [initialHistory] 
      } as Asset]);
      showToast(`Asset ${newId} added successfully`);
    }
    setIsAddModalOpen(false);
    setEditingAsset(null);
  };

  const handleCheckOut = (asset: Asset, person: string) => {
    if (!person) {
      showToast('Please specify who is checking out', 'error');
      return;
    }
    const timestamp = new Date().toISOString();
    const historyEntry: HistoryEntry = {
      id: `h-${Date.now()}`,
      timestamp,
      action: 'Checked Out',
      user: 'Admin',
      details: `Checked out to ${person}`
    };
    setAssets(prev => prev.map(a => a.id === asset.id ? {
      ...a,
      assigned: person,
      lastCheckedOut: timestamp,
      history: [historyEntry, ...(a.history || [])]
    } : a));
    setSelectedAsset(prev => prev ? {
      ...prev,
      assigned: person,
      lastCheckedOut: timestamp,
      history: [historyEntry, ...(prev.history || [])]
    } : null);
    showToast(`Checked out to ${person}`);
  };

  const handleCheckIn = (asset: Asset) => {
    const timestamp = new Date().toISOString();
    const historyEntry: HistoryEntry = {
      id: `h-${Date.now()}`,
      timestamp,
      action: 'Checked In',
      user: 'Admin',
      details: `Checked in from ${asset.assigned}`
    };
    setAssets(prev => prev.map(a => a.id === asset.id ? {
      ...a,
      assigned: '',
      lastCheckedIn: timestamp,
      history: [historyEntry, ...(a.history || [])]
    } : a));
    setSelectedAsset(prev => prev ? {
      ...prev,
      assigned: '',
      lastCheckedIn: timestamp,
      history: [historyEntry, ...(prev.history || [])]
    } : null);
    showToast(`Checked in successfully`);
  };

  const handleCloseDetail = () => {
    setIsDetailModalOpen(false);
    setDetailTab('details');
    setCheckoutPerson('');
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Location', 'Status', 'Assigned', 'Cost'];
    const rows = assets.map(a => [a.id, a.name, a.category, a.location, a.status, a.assigned, a.cost]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "vg_assets_export.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV Exported successfully');
  };

  const handleStatClick = (type: string) => {
    navigateTo('assets');
    setSort('default');
    if (type === 'total') setFilterChip('all');
    if (type === 'active') setFilterChip('status:Active');
    if (type === 'attention') setFilterChip('status:Attention');
    if (type === 'value') {
      setFilterChip('all');
      setSort('value-desc');
    }
  };

  const handleCategoryClick = (cat: string) => {
    navigateTo('assets');
    setFilterChip(cat);
  };

  const handleAlertClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDetailModalOpen(true);
  };

  const handleLocFilter = (loc: string) => {
    setLocFilter(loc);
    setIsDrawerOpen(false);
    if (view === 'assets') {
      setFilterChip(loc === 'all' ? 'all' : `loc:${loc}`);
    }
    showToast(loc === 'all' ? 'All locations' : `Filtered: ${loc}`);
  };

  const handleDrillDownLoc = (loc: string) => {
    setLocFilter('all');
    setFilterChip(`loc:${loc}`);
    navigateTo('assets');
    setSort('default');
  };

  return (
    <div className="min-h-screen selection:bg-indigo-100 transition-colors duration-300">
      {/* --- Topbar --- */}
      <header className="topbar">
        <div className="topbar-brand">
          <AnimatePresence>
            {view !== 'dashboard' && (
              <motion.button 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={goBack} 
                className="back-btn"
                aria-label="Go Back"
              >
                <ChevronLeft size={20} />
              </motion.button>
            )}
          </AnimatePresence>
          <div className="logo-badge">
            <div className="logo-dot" />
            <span>VG ENERGY</span>
          </div>
          <div className="topbar-sub hidden sm:block">Asset Register</div>
        </div>
        <div className="topbar-actions">
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="icon-btn" title="Toggle Theme">
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button onClick={() => { navigateTo('assets'); setTimeout(() => document.getElementById('search-input')?.focus(), 100); }} className="icon-btn">
            <Search size={18} />
          </button>
          <button onClick={() => setIsDrawerOpen(true)} className="icon-btn">
            <Menu size={18} />
          </button>
          <button onClick={handleAddAsset} className="add-fab">
            <Plus size={24} />
          </button>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="scroll-area">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="view active"
            >
              <div className="stats-grid">
                <div className="stat-card total" onClick={() => handleStatClick('total')}>
                  <div className="stat-label">Total Assets</div>
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-sub">{locFilter === 'all' ? 'Across all sites' : locFilter}</div>
                  <div className="stat-icon"><LayoutGrid size={24} /></div>
                </div>
                <div className="stat-card active" onClick={() => handleStatClick('active')}>
                  <div className="stat-label">Operational</div>
                  <div className="stat-value">{stats.active}</div>
                  <div className="stat-sub">{Math.round(stats.active / (stats.total || 1) * 100)}% of total</div>
                  <div className="stat-icon"><CheckCircle2 size={24} /></div>
                </div>
                <div className="stat-card attention" onClick={() => handleStatClick('attention')}>
                  <div className="stat-label">Attention</div>
                  <div className="stat-value">{stats.attention}</div>
                  <div className="stat-sub">Repair / Missing</div>
                  <div className="stat-icon"><AlertTriangle size={24} /></div>
                </div>
                <div className="stat-card value" onClick={() => handleStatClick('value')}>
                  <div className="stat-label">Asset Value</div>
                  <div className="stat-value">
                    <div className="flex flex-col">
                      <span>{fmtMoney(stats.value)}</span>
                      <span className="text-xs opacity-50 font-normal gbp-secondary">{fmtGBP(stats.value)}</span>
                    </div>
                  </div>
                  <div className="stat-sub">Current book value</div>
                  <div className="stat-icon"><DollarSign size={24} /></div>
                </div>
              </div>

              <div className="panel">
                <div className="sec-header">
                  <div className="sec-title">Categories</div>
                  <div className="sec-count">{CATEGORIES.length}</div>
                </div>
                <div className="space-y-1">
                  {CATEGORIES.map(cat => {
                    const count = assets.filter(a => a.category === cat.name && (locFilter === 'all' || a.location === locFilter)).length;
                    const maxCount = Math.max(...CATEGORIES.map(c => assets.filter(a => a.category === c.name && (locFilter === 'all' || a.location === locFilter)).length), 1);
                    return (
                      <button 
                        key={cat.name}
                        onClick={() => handleCategoryClick(cat.name)}
                        className="cat-item"
                      >
                        <div className="cat-icon">{cat.symbol}</div>
                        <div className="cat-info">
                          <div className="cat-name">{cat.name}</div>
                          <div className="cat-count">{count} asset{count !== 1 ? 's' : ''}</div>
                        </div>
                        <div className="cat-bar-wrap">
                          <div 
                            className="cat-bar" 
                            style={{ width: `${(count / maxCount) * 100}%` }}
                          />
                        </div>
                        <div className="cat-num">{count}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="panel">
                <div className="sec-header">
                  <div className="sec-title">Maintenance Alerts</div>
                  <div className="sec-count">{alerts.length}</div>
                </div>
                <div className="space-y-2">
                  {alerts.length > 0 ? alerts.slice(0, 5).map((al, idx) => (
                    <button 
                      key={idx}
                      onClick={() => handleAlertClick(al!.a)}
                      className={`alert-item ${al!.type}`}
                    >
                      <div className="alert-dot" />
                      <div className="alert-text">
                        <div className="alert-name">{al!.a.name}</div>
                        <div className="alert-sub">{al!.a.id} • {al!.a.location} • {al!.msg}</div>
                      </div>
                      <div className="alert-badge">
                        {al!.type === 'urgent' ? 'Overdue' : al!.type === 'warning' ? 'Soon' : 'Info'}
                      </div>
                    </button>
                  )) : (
                    <div className="empty-state">
                      <div className="empty-icon">✓</div>
                      <div className="empty-text">All clear</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="panel">
                <div className="sec-header">
                  <div className="sec-title">By Location</div>
                  <div className="sec-count">{LOCATIONS.length}</div>
                </div>
                <div className="space-y-1">
                  {LOCATIONS.map(loc => {
                    const count = assets.filter(a => a.location === loc).length;
                    const totalVal = assets.filter(a => a.location === loc).reduce((s, a) => s + calcVal(a.cost, a.purchaseDate), 0);
                    const maxLocCount = Math.max(...LOCATIONS.map(l => assets.filter(a => a.location === l).length), 1);
                    return (
                      <button 
                        key={loc}
                        onClick={() => handleDrillDownLoc(loc)}
                        className="cat-item"
                      >
                        <div className="cat-icon">📍</div>
                        <div className="cat-info">
                          <div className="cat-name">{loc}</div>
                          <div className="cat-count">{count} assets • {fmtMoney(totalVal)}</div>
                        </div>
                        <div className="cat-bar-wrap">
                          <div 
                            className="cat-bar" 
                            style={{ width: `${(count / maxLocCount) * 100}%` }}
                          />
                        </div>
                        <div className="cat-num">{count}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="panel">
                <div className="sec-header">
                  <div className="sec-title">Staff Overview</div>
                  <div className="sec-count">{staffList.length}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {staffList.slice(0, 4).map(staff => (
                    <button 
                      key={staff.name}
                      onClick={() => { navigateTo('staff'); setStaffSearch(staff.name); }}
                      className="cat-item"
                    >
                      <div className="cat-icon">👤</div>
                      <div className="cat-info">
                        <div className="cat-name">{staff.name}</div>
                        <div className="cat-count">{staff.count} device{staff.count !== 1 ? 's' : ''}</div>
                      </div>
                      <div className="cat-num">{staff.count}</div>
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => navigateTo('staff')}
                  className="w-full mt-4 py-2 rounded-xl bg-surface hover:bg-accent hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  View Full Staff Directory <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          ) : view === 'staff' ? (
            <motion.div 
              key="staff"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="view active space-y-6"
            >
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Staff Directory</h1>
                <div className="text-xs font-mono opacity-50 uppercase tracking-widest">
                  {staffList.length} Personnel
                </div>
              </div>

              <div className="search-bar">
                <span className="text-slate-400"><Search size={18} /></span>
                <input 
                  type="text" 
                  placeholder="Search staff members..." 
                  className="search-input"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  autoComplete="off"
                />
                {staffSearch && (
                  <button onClick={() => setStaffSearch('')} className="text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staffList.map(staff => (
                  <div key={staff.name} className="asset-card p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center shadow-sm">
                          <User size={24} />
                        </div>
                        <div>
                          <div className="text-lg font-bold">{staff.name}</div>
                          <div className="text-xs opacity-60">{staff.count} {staff.count === 1 ? 'Device' : 'Devices'} Assigned</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 pt-2 border-t border-surface">
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-40">Assigned Equipment</div>
                      <div className="flex flex-wrap gap-2">
                        {staff.assets.map(a => (
                          <div 
                            key={a.id} 
                            onClick={() => { setSelectedAsset(a); setIsDetailModalOpen(true); }}
                            className="px-2 py-1 rounded-lg bg-surface text-[11px] font-medium border border-transparent hover:border-accent cursor-pointer transition-colors"
                          >
                            {a.name}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        setSearchQuery(staff.name);
                        navigateTo('assets');
                        setFilterChip('all');
                      }}
                      className="w-full py-2 rounded-xl bg-surface hover:bg-accent hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      View All in Register <ChevronRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="assets"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="view active"
            >
              <div className="search-bar">
                <span className="text-slate-400"><Search size={18} /></span>
                <input 
                  id="search-input"
                  type="text" 
                  placeholder="Search by name, ID or person..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoComplete="off"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="filter-chips scrollbar-hide">
                <div className={`chip ${filterChip === 'all' ? 'active' : ''}`} onClick={() => setFilterChip('all')}>All</div>
                {CATEGORIES.map(cat => (
                  <div 
                    key={cat.name} 
                    className={`chip ${filterChip === cat.name ? 'active' : ''}`} 
                    onClick={() => setFilterChip(cat.name)}
                  >
                    {cat.symbol} {cat.name}
                  </div>
                ))}
                <div className={`chip ${filterChip === 'status:Active' ? 'active' : ''}`} onClick={() => setFilterChip('status:Active')}>Active</div>
                <div className={`chip ${filterChip === 'status:Attention' ? 'active' : ''}`} onClick={() => setFilterChip('status:Attention')}>⚠ Attention</div>
                {LOCATIONS.map(loc => (
                  <div 
                    key={loc} 
                    className={`chip ${filterChip === `loc:${loc}` ? 'active' : ''}`} 
                    onClick={() => setFilterChip(`loc:${loc}`)}
                  >
                    📍 {loc}
                  </div>
                ))}
              </div>

              <div className="mb-4 text-[13px] font-medium opacity-60">
                Showing <span className="text-accent font-bold">{filteredAssets.length}</span> assets
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAssets.length > 0 ? filteredAssets.slice(0, displayCount).map(asset => (
                  <AssetCard 
                    key={asset.id} 
                    asset={asset} 
                    onView={() => { setSelectedAsset(asset); setIsDetailModalOpen(true); }}
                    onEdit={() => handleEditAsset(asset)}
                    onDelete={() => handleDeleteAsset(asset.id)}
                  />
                )) : (
                  <div className="empty-state">
                    <div className="empty-icon">◫</div>
                    <div className="empty-text">No assets match your filters</div>
                  </div>
                )}
                {filteredAssets.length > displayCount && (
                  <button className="load-more-btn" onClick={() => setDisplayCount(prev => prev + 12)}>
                    Load more assets ({filteredAssets.length - displayCount} remaining)
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- Bottom Nav --- */}
      <nav className="bottom-nav">
        <div className={`nav-tab ${view === 'dashboard' ? 'active' : ''}`} onClick={() => { navigateTo('dashboard'); setLocFilter('all'); }}>
          <div className="tab-icon"><LayoutGrid size={22} /></div>
          <div>Dashboard</div>
        </div>
        <div className={`nav-tab ${view === 'assets' && filterChip !== 'status:Attention' && filterChip !== 'alerts' ? 'active' : ''}`} onClick={() => { navigateTo('assets'); setFilterChip('all'); setSort('default'); }}>
          <div className="tab-icon"><FileText size={22} /></div>
          <div>Assets</div>
        </div>
        <div className={`nav-tab ${view === 'staff' ? 'active' : ''}`} onClick={() => { navigateTo('staff'); setStaffSearch(''); }}>
          <div className="tab-icon"><User size={22} /></div>
          <div>Staff</div>
        </div>
        <div className="nav-tab" onClick={() => setIsDrawerOpen(true)}>
          <div className="tab-icon"><Menu size={22} /></div>
          <div>More</div>
        </div>
      </nav>

      {/* --- Modals --- */}
      <Drawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        onLocFilter={handleLocFilter}
        onAdd={handleAddAsset}
        onExport={exportCSV}
        onViewChange={navigateTo}
        onPrintLabels={() => window.print()}
      />

      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Confirm Delete"
      >
        <div className="space-y-6 py-2">
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-sm">
              <Trash2 size={32} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Delete Asset?</h3>
              <p className="text-sm opacity-60 mt-1">This action cannot be undone. Are you sure you want to delete asset <span className="text-accent font-mono font-bold">{assetToDelete}</span>?</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setIsDeleteModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button onClick={confirmDelete} className="btn btn-primary bg-red-500 text-white">Delete</button>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title={editingAsset?.id ? `Edit — ${editingAsset.id}` : 'Add Asset'}
      >
        <form onSubmit={handleSaveAsset} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Asset Name *</label>
            <input 
              className="form-input"
              value={editingAsset?.name || ''}
              onChange={e => setEditingAsset(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Dell Latitude 5520"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select 
                className="form-select"
                value={editingAsset?.category || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="">Select...</option>
                {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <select 
                className="form-select"
                value={editingAsset?.location || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, location: e.target.value }))}
              >
                <option value="">Select...</option>
                {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select 
                className="form-select"
                value={editingAsset?.status || 'Active'}
                onChange={e => setEditingAsset(prev => ({ ...prev, status: e.target.value as any }))}
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Condition</label>
              <select 
                className="form-select"
                value={editingAsset?.condition || 'Good'}
                onChange={e => setEditingAsset(prev => ({ ...prev, condition: e.target.value as any }))}
              >
                {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Serial Number</label>
              <input 
                className="form-input"
                value={editingAsset?.serial || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, serial: e.target.value }))}
                placeholder="Manufacturer serial"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Assigned To</label>
              <input 
                className="form-input"
                value={editingAsset?.assigned || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, assigned: e.target.value }))}
                placeholder="Person responsible"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Purchase Date</label>
              <input 
                type="date"
                className="form-input"
                value={editingAsset?.purchaseDate || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, purchaseDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Cost ($)</label>
              <input 
                type="number"
                className="form-input"
                value={editingAsset?.cost || 0}
                onChange={e => setEditingAsset(prev => ({ ...prev, cost: parseFloat(e.target.value) }))}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Warranty Expiry</label>
              <input 
                type="date"
                className="form-input"
                value={editingAsset?.warranty || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, warranty: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Supplier</label>
              <input 
                className="form-input"
                value={editingAsset?.supplier || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, supplier: e.target.value }))}
                placeholder="Vendor name"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Last Maintenance</label>
              <input 
                type="date"
                className="form-input"
                value={editingAsset?.lastMaint || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, lastMaint: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Next Maintenance</label>
              <input 
                type="date"
                className="form-input"
                value={editingAsset?.nextMaint || ''}
                onChange={e => setEditingAsset(prev => ({ ...prev, nextMaint: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea 
              className="form-textarea"
              value={editingAsset?.notes || ''}
              onChange={e => setEditingAsset(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional details..."
            />
          </div>
          <div className="modal-footer px-0">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Asset</button>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isDetailModalOpen} 
        onClose={handleCloseDetail} 
        title="Asset Details"
      >
        {selectedAsset && (
          <div className="space-y-4">
            {/* Tabs */}
            <div className="detail-tabs">
              <button 
                className={`detail-tab ${detailTab === 'details' ? 'active' : ''}`}
                onClick={() => setDetailTab('details')}
              >
                <Info size={14} /> Details
              </button>
              <button 
                className={`detail-tab ${detailTab === 'history' ? 'active' : ''}`}
                onClick={() => setDetailTab('history')}
              >
                <History size={14} /> History
              </button>
              <button 
                className={`detail-tab ${detailTab === 'qr' ? 'active' : ''}`}
                onClick={() => setDetailTab('qr')}
              >
                <QrCode size={14} /> QR Code
              </button>
            </div>

            {detailTab === 'details' && (
              <div className="space-y-1">
                <div className="detail-row">
                  <span className="detail-label">Asset ID</span>
                  <span className="detail-value font-mono text-accent font-bold">{selectedAsset.id}</span>
                </div>
                <DetailRow label="Name" value={selectedAsset.name} />
                <DetailRow label="Category" value={selectedAsset.category} />
                <DetailRow label="Location" value={selectedAsset.location} />
                <DetailRow label="Status" value={selectedAsset.status} />
                <DetailRow label="Condition" value={selectedAsset.condition} />
                <DetailRow label="Assigned To" value={selectedAsset.assigned || '—'} />
                <DetailRow label="Purchase Date" value={fmtDate(selectedAsset.purchaseDate)} />
                <DetailRow label="Purchase Cost" amount={selectedAsset.cost} />
                <DetailRow label="Current Value" amount={calcVal(selectedAsset.cost, selectedAsset.purchaseDate)} />
                <DetailRow label="Next Maintenance" value={fmtDate(selectedAsset.nextMaint)} />
                
                {/* Check-in / Check-out Flow */}
                <div className="checkout-box">
                  <div className="checkout-title">
                    {selectedAsset.assigned ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                    {selectedAsset.assigned ? 'Check-in Asset' : 'Check-out Asset'}
                  </div>
                  {!selectedAsset.assigned ? (
                    <div className="space-y-3">
                      <div className="form-group">
                        <label className="text-xs font-bold opacity-50 uppercase">Assign to Staff Member</label>
                        <input 
                          type="text" 
                          className="input" 
                          placeholder="Enter staff name..."
                          value={checkoutPerson}
                          onChange={(e) => setCheckoutPerson(e.target.value)}
                        />
                      </div>
                      <button 
                        onClick={() => handleCheckOut(selectedAsset, checkoutPerson)}
                        className="btn btn-primary w-full"
                      >
                        Check Out Now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm opacity-70">Currently assigned to <strong>{selectedAsset.assigned}</strong>.</p>
                      <button 
                        onClick={() => handleCheckIn(selectedAsset)}
                        className="btn btn-accent w-full"
                      >
                        Confirm Check-in
                      </button>
                    </div>
                  )}
                </div>

                {selectedAsset.notes && (
                  <div className="py-3">
                    <div className="detail-label mb-1">Notes</div>
                    <div className="text-sm opacity-70 leading-relaxed">{selectedAsset.notes}</div>
                  </div>
                )}
              </div>
            )}

            {detailTab === 'history' && (
              <div className="history-list">
                {selectedAsset.history?.map((entry) => (
                  <div key={entry.id} className="history-item">
                    <div className="history-icon">
                      <Clock size={14} />
                    </div>
                    <div className="history-content">
                      <div className="history-header">
                        <span className="history-action">{entry.action}</span>
                        <span className="history-time">{fmtDate(entry.timestamp)}</span>
                      </div>
                      <div className="history-details">{entry.details}</div>
                      <div className="history-user">by {entry.user}</div>
                    </div>
                  </div>
                ))}
                {(!selectedAsset.history || selectedAsset.history.length === 0) && (
                  <div className="text-center py-8 opacity-50 text-sm italic">No history recorded yet.</div>
                )}
              </div>
            )}

            {detailTab === 'qr' && (
              <div className="qr-container">
                <QRCodeSVG 
                  value={`${window.location.origin}/asset/${selectedAsset.id}`} 
                  size={180}
                  level="H"
                  includeMargin={true}
                />
                <div className="qr-label">{selectedAsset.id}</div>
                <p className="text-[10px] opacity-40 mt-4 text-center max-w-[200px]">
                  Scan to view asset details or perform quick check-in/out
                </p>
                <button 
                  onClick={() => window.print()} 
                  className="btn btn-ghost btn-sm mt-6 gap-2"
                >
                  <Printer size={14} /> Print Label
                </button>
              </div>
            )}

            <div className="modal-footer px-0 pt-4">
              <button onClick={handleCloseDetail} className="btn btn-ghost">Close</button>
              <button onClick={() => { handleEditAsset(selectedAsset); setIsDetailModalOpen(false); }} className="btn btn-primary">Edit</button>
            </div>
          </div>
        )}
      </Modal>

      {/* --- Toast --- */}
      <div className={`toast ${toast ? 'show' : ''} ${toast?.type === 'error' ? 'error' : ''}`}>
        {toast?.msg}
      </div>
    </div>
  );
}

// --- Sub-components ---

function AssetCard({ asset, onView, onEdit, onDelete }: any) {
  const statusKey = asset.status.replace(/\s+/g, '-');
  const pct = depPct(asset.cost, asset.purchaseDate);
  const valColor = pct > 70 ? 'var(--green)' : pct > 40 ? 'var(--amber)' : 'var(--red)';
  const nd = daysUntil(asset.nextMaint);
  const maintClass = nd === null ? 'maint-ok' : nd <= 0 ? 'maint-overdue' : nd <= 30 ? 'maint-soon' : 'maint-ok';
  const maintText = nd === null ? '' : nd <= 0 ? 'Overdue' : nd <= 30 ? `${nd}d` : fmtDate(asset.nextMaint);

  return (
    <div className={`asset-card status-${statusKey}`} onClick={onView}>
      <div className="ac-top">
        <div className="flex items-center gap-2">
          <div className="ac-name">{asset.name}</div>
          <QrCode size={12} className="opacity-30" />
        </div>
        <div className="ac-id">{asset.id}</div>
      </div>
      <div className="ac-tags">
        <span className="tag tag-cat">{asset.category}</span>
        <span className={`tag tag-loc-${asset.location}`}>{asset.location}</span>
        <span className={`tag tag-status-${statusKey}`}>{asset.status}</span>
      </div>
      <div className="flex items-center gap-2 px-4 py-2 opacity-60 text-[11px] font-medium border-t border-surface">
        <User size={12} className="text-accent" />
        <span>{asset.assigned || 'Unassigned'}</span>
      </div>
      <div className="ac-bottom">
        <div>
          <div className="ac-price-group">
            <div className="ac-value" style={{ color: valColor }}>{fmtMoney(calcVal(asset.cost, asset.purchaseDate))}</div>
            <div className="ac-sub-value gbp-secondary">{fmtGBP(calcVal(asset.cost, asset.purchaseDate))}</div>
          </div>
          <div className="ac-assigned">{asset.assigned || 'Unassigned'}</div>
        </div>
        <div className={`ac-maint ${maintClass}`}>
          {maintText && (
            <div className="flex items-center gap-1">
              <Clock size={10} />
              {maintText}
            </div>
          )}
        </div>
      </div>
      <div className="ac-actions" onClick={e => e.stopPropagation()}>
        <button onClick={onView} className="ac-btn ac-btn-view flex items-center justify-center gap-1.5">
          <Eye size={14} /> View
        </button>
        <button onClick={onEdit} className="ac-btn ac-btn-edit flex items-center justify-center gap-1.5">
          <Edit3 size={14} /> Edit
        </button>
        <button onClick={onDelete} className="ac-btn ac-btn-del flex items-center justify-center gap-1.5">
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </div>
  );
}

function DetailRow({ label, value, amount }: { label: string, value?: string, amount?: number }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">
        {amount !== undefined ? (
          <div className="flex flex-col items-end">
            <span className="font-bold">{fmtMoney(amount)}</span>
            <span className="text-[10px] opacity-50 font-normal gbp-secondary">{fmtGBP(amount)}</span>
          </div>
        ) : value}
      </span>
    </div>
  );
}

function Modal({ isOpen, onClose, title, children }: any) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="modal"
      >
        <div className="modal-handle" />
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button onClick={onClose} className="modal-close">✕</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function Drawer({ isOpen, onClose, onLocFilter, onAdd, onExport, onViewChange, onPrintLabels }: any) {
  return (
    <>
      <div className={`drawer-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <div className={`drawer ${isOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <div className="drawer-title">VG Energy</div>
          <div className="drawer-sub">Smart Asset Register v1.0</div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="drawer-section">
            <div className="drawer-label">Navigation</div>
            <div className="drawer-item" onClick={() => { onViewChange('dashboard'); onClose(); }}>
              <LayoutGrid size={16} />
              <span>Dashboard</span>
            </div>
            <div className="drawer-item" onClick={() => { onViewChange('assets'); onClose(); }}>
              <FileText size={16} />
              <span>Asset Register</span>
            </div>
            <div className="drawer-item" onClick={() => { onViewChange('staff'); onClose(); }}>
              <User size={16} />
              <span>Staff Directory</span>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-label">Filter by Location</div>
            <div className="drawer-item" onClick={() => onLocFilter('all')}>
              <MapPin size={16} className="text-accent" />
              <span>All Offices</span>
            </div>
            {LOCATIONS.map(loc => (
              <div key={loc} className="drawer-item" onClick={() => onLocFilter(loc)}>
                <MapPin size={16} />
                <span>{loc} Office</span>
              </div>
            ))}
          </div>

          <div className="drawer-section">
            <div className="drawer-label">Actions</div>
            <div className="drawer-item" onClick={() => { onAdd(); onClose(); }}>
              <Plus size={16} />
              <span>Add New Asset</span>
            </div>
            <div className="drawer-item" onClick={() => { onExport(); onClose(); }}>
              <Download size={16} />
              <span>Export CSV</span>
            </div>
            <div className="drawer-item" onClick={() => { onPrintLabels(); onClose(); }}>
              <QrCode size={16} />
              <span>Print QR Labels</span>
            </div>
            <div className="drawer-item" onClick={() => { window.print(); onClose(); }}>
              <Printer size={16} />
              <span>Print Report</span>
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          © 2026 Versatile Group<br />Confidential — Internal Use Only
        </div>
      </div>
    </>
  );
}
