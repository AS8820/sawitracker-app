import React, { useState, useMemo, useEffect } from 'react';
import {
  Sprout,
  Wallet,
  CalendarDays,
  Users,
  FileText,
  Settings,
  Plus,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock,
  MapPin,
  X,
  Bell,
  Home,
  Layers,
  FileSpreadsheet,
  Download,
  HelpCircle,
  Edit2,
  Trash2,
  Info,
  LogOut,
  Droplets,
  Wrench,
  Sparkles,
  Send,
  Loader2,
  Filter,
  Check,
  Fuel,
  BrainCircuit,
  AlertTriangle,
  CalendarClock,
  CheckSquare
} from 'lucide-react';

const USERS_DB_KEY = 'sawittrack_v3_users_db';
const SESSION_KEY = 'sawittrack_v3_current_user';

// Data awal premium untuk mockup fidelitas tinggi
const initialKebun = [
  { id: 1, name: 'Ladang Utama', blocks: ['Blok A', 'Blok B'], area: '120', trees: '3450', lastHarvest: '2 hari lepas', status: 'Baik' },
  { id: 2, name: 'Kebun Felda Tenggaroh 4', blocks: ['Zon Utara'], area: '45', trees: '1200', lastHarvest: '5 hari lepas', status: 'Baik' },
  { id: 3, name: 'Kebun Bukit Gambir', blocks: ['Zon Selatan'], area: '65', trees: '1850', lastHarvest: '1 minggu lepas', status: 'Sederhana' }
];

const initialTransactions = [
  { id: 1, kebunId: 1, type: 'income', category: 'Jualan FFB', tonnage: 4.56, pricePerTon: 2300, amount: 10488, date: '2026-05-12', buyer: 'Koperasi Sawit Maju', note: 'Gred A' },
  { id: 2, kebunId: 1, type: 'income', category: 'Jualan FFB', tonnage: 5.20, pricePerTon: 2280, amount: 11856, date: '2026-05-09', buyer: 'Kilang Sawit Sejahtera', note: 'Minyak Tinggi' },
  { id: 3, kebunId: 1, type: 'income', category: 'Jualan FFB', tonnage: 6.10, pricePerTon: 2250, amount: 13725, date: '2026-05-06', buyer: 'Koperasi Sawit Maju', note: 'Standard' },
  { id: 5, kebunId: 1, type: 'expense', category: 'Baja', amount: 2450, date: '2026-05-12', note: 'Baja NPK 15:15:15' },
  { id: 6, kebunId: 1, type: 'expense', category: 'Racun', amount: 1150, date: '2026-05-11', note: 'Racun Rumpai' },
  { id: 7, kebunId: 1, type: 'expense', category: 'Upah', amount: 4800, date: '2026-05-10', note: 'Upah Pekerja Kait' }
];

// Data awal untuk Peringatan (Reminders)
const initialReminders = [
  { id: 1, kebunId: 1, type: 'Baja', date: '2026-06-15', status: 'pending', note: 'Tabur NPK Biru di Blok A' },
  { id: 2, kebunId: 1, type: 'Kait Buah', date: '2026-05-25', status: 'pending', note: 'Pusingan pertama bulan depan' }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem(SESSION_KEY) || null);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  const isAuth = useMemo(() => !!currentUser, [currentUser]);
  const userStoragePrefix = useMemo(() => currentUser ? `user_${btoa(currentUser).replace(/=/g, '')}` : 'guest', [currentUser]);

  // Konfigurasi Antarmuka Utama
  const [activeTab, setActiveTab] = useState('utama'); // 'utama', 'perbelanjaan', 'jualan', 'lain_lain'
  const [jualanSubTab, setJualanSubTab] = useState('ringkasan'); // 'ringkasan', 'sejarah'
  const [showKebunDropdown, setShowKebunDropdown] = useState(false);
  const [activeKebunId, setActiveKebunId] = useState(1);
  
  // FILTER STATE (MONTH + YEAR) & DISPLAY TOGGLE
  const [monthFilter, setMonthFilter] = useState('Semua');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // States Data Utama
  const [kebunList, setKebunList] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [reminders, setReminders] = useState([]); // State untuk peringatan

  // States untuk Sub-Modal Simulator & CRUD Kebun
  const [showAddKebun, setShowAddKebun] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [editingKebunId, setEditingKebunId] = useState(null);
  const [editKebunName, setEditKebunName] = useState('');
  const [editKebunArea, setEditKebunArea] = useState('');
  const [editKebunTrees, setEditKebunTrees] = useState('');

  // Sesi Tambahan Eksport & Panduan Penggunaan
  const [isExporting, setIsExporting] = useState(false);
  const [exportStep, setExportStep] = useState('');
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [exportScope, setExportScope] = useState('current');
  const [exportKebunId, setExportKebunId] = useState(1);
  const [generatedFileName, setGeneratedFileName] = useState('');
  const [guideTab, setGuideTab] = useState('asas'); // 'asas', 'transaksi', 'pintar_ai'

  // Formulir Tambah Kebun Baru
  const [newKebunName, setNewKebunName] = useState('');
  const [newKebunArea, setNewKebunArea] = useState('');
  const [newKebunTrees, setNewKebunTrees] = useState('');

  // States Transaksi Tambah Cepat
  const [quickType, setQuickType] = useState('income');
  const [quickCategory, setQuickCategory] = useState('Baja');
  const [customCategoryName, setCustomCategoryName] = useState(''); 
  const [quickAmount, setQuickAmount] = useState('');
  const [quickTonnage, setQuickTonnage] = useState('');
  const [quickPrice, setQuickPrice] = useState('');
  const [quickDate, setQuickDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [quickNote, setQuickNote] = useState('');

  // --- STATE PERINGATAN BARU ---
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [reminderType, setReminderType] = useState('Baja');
  const [reminderDate, setReminderDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [reminderNote, setReminderNote] = useState('');

  // --- GEMINI API ADVISOR STATE ---
  const [showAiAdvisor, setShowAiAdvisor] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiTitle, setAiTitle] = useState('Penasihat AI SawitTrack');
  const [selectedAiFeature, setSelectedAiFeature] = useState('general');

  // --- STATE JANA PERINGATAN AI ---
  const [isGeneratingReminders, setIsGeneratingReminders] = useState(false);

  // --- 🔔 NOTIFIKASI STATE ---
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [isGeneratingNotification, setIsGeneratingNotification] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Syor Pembajaan Blok A', desc: 'AI mengesyorkan taburan baja NPK Blue bermula esok berdasarkan cuaca optimum.', date: 'Baru Sahaja', unread: true, category: 'baja' },
    { id: 2, title: 'Kemas Kini Harga FFB MPOB', desc: 'Harga purata FFB hari ini meningkat sebanyak RM 15.40/Tan di zon selatan.', date: '2 jam lepas', unread: true, category: 'harga' },
    { id: 3, title: 'Servis Jentera Traktor', desc: 'Traktor roda 4 anda memerlukan servis minyak pelincir dalam 3 hari lagi.', date: '1 hari lepas', unread: true, category: 'mesin' }
  ]);

  useEffect(() => {
    if (!currentUser) return;
    const savedKebun = localStorage.getItem(`${userStoragePrefix}_kebun`);
    const savedTx = localStorage.getItem(`${userStoragePrefix}_tx`);
    const savedReminders = localStorage.getItem(`${userStoragePrefix}_reminders`);
    
    setKebunList(savedKebun ? JSON.parse(savedKebun) : initialKebun);
    setTransactions(savedTx ? JSON.parse(savedTx) : initialTransactions);
    setReminders(savedReminders ? JSON.parse(savedReminders) : initialReminders);
  }, [currentUser, userStoragePrefix]);

  useEffect(() => {
    if (!currentUser || kebunList.length === 0) return;
    localStorage.setItem(`${userStoragePrefix}_kebun`, JSON.stringify(kebunList));
    localStorage.setItem(`${userStoragePrefix}_tx`, JSON.stringify(transactions));
    localStorage.setItem(`${userStoragePrefix}_reminders`, JSON.stringify(reminders));
  }, [kebunList, transactions, reminders, currentUser, userStoragePrefix]);

  const activeKebun = useMemo(() => {
    return kebunList.find(k => k.id === activeKebunId) || kebunList[0] || { name: 'Tiada Kebun', area: '0', trees: '0', lastHarvest: '-', status: '-' };
  }, [kebunList, activeKebunId]);

  const activeTransactions = useMemo(() => {
    return transactions.filter(t => t.kebunId === activeKebunId);
  }, [transactions, activeKebunId]);

  const activeReminders = useMemo(() => {
    return reminders.filter(r => r.kebunId === activeKebunId && r.status === 'pending')
                    .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [reminders, activeKebunId]);

  // Pemetaan Filter Dinamis Bulan + Tahun
  const availableMonths = useMemo(() => {
    const list = ['Semua'];
    activeTransactions.forEach(t => {
      const mYear = new Date(t.date).toLocaleString('ms-MY', { month: 'long', year: 'numeric' });
      if (!list.includes(mYear)) list.push(mYear);
    });
    return list;
  }, [activeTransactions]);

  const computedStats = useMemo(() => {
    let income = 0; let expense = 0; let totalTonnage = 0;
    let baja = 0; let racun = 0; let upah = 0; let baikPulih = 0;
    let minyak = 0; let peralatan = 0; let lainLain = 0;

    activeTransactions.forEach(t => {
      const tMonthYear = new Date(t.date).toLocaleString('ms-MY', { month: 'long', year: 'numeric' });
      if (monthFilter === 'Semua' || tMonthYear === monthFilter) {
        if (t.type === 'income') {
          income += Number(t.amount || 0);
          totalTonnage += Number(t.tonnage || 0);
        } else {
          expense += Number(t.amount || 0);
          if (t.category === 'Baja') baja += Number(t.amount || 0);
          else if (t.category === 'Racun') racun += Number(t.amount || 0);
          else if (t.category === 'Upah') upah += Number(t.amount || 0);
          else if (t.category === 'Baik Pulih') baikPulih += Number(t.amount || 0);
          else if (t.category === 'Minyak') minyak += Number(t.amount || 0);
          else if (t.category === 'Peralatan') peralatan += Number(t.amount || 0);
          else lainLain += Number(t.amount || 0);
        }
      }
    });
    return { 
      income, 
      expense, 
      profit: income - expense, 
      totalTonnage, 
      categories: { baja, racun, upah, baikPulih, minyak, peralatan, lainLain } 
    };
  }, [activeTransactions, monthFilter]);

  // Pengiraan Dinamik peratusan bagi Carta Pai
  const pieChartData = useMemo(() => {
    const { baja, racun, upah, baikPulih, minyak, peralatan, lainLain } = computedStats.categories;
    const total = baja + racun + upah + baikPulih + minyak + peralatan + lainLain;
    
    if (total === 0) {
      return [
        { label: 'Baja', pct: 30, color: '#059669', amount: 2450 },
        { label: 'Racun', pct: 15, color: '#ef4444', amount: 1150 },
        { label: 'Upah', pct: 35, color: '#f59e0b', amount: 4800 },
        { label: 'Minyak', pct: 10, color: '#0284c7', amount: 180 },
        { label: 'Lain-lain', pct: 10, color: '#78716c', amount: 320 }
      ];
    }

    const segments = [
      { label: 'Baja', amount: baja, color: '#059669' },
      { label: 'Racun', amount: racun, color: '#ef4444' },
      { label: 'Upah', amount: upah, color: '#f59e0b' },
      { label: 'Repair', amount: baikPulih, color: '#a855f7' },
      { label: 'Minyak', amount: minyak, color: '#0284c7' },
      { label: 'Alatan', amount: peralatan, color: '#ec4899' },
      { label: 'Lain-lain', amount: lainLain, color: '#78716c' }
    ];

    return segments
      .map(seg => ({
        ...seg,
        pct: Math.round((seg.amount / total) * 100)
      }))
      .filter(seg => seg.amount > 0);
  }, [computedStats]);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    const db = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '{}');
    const lowerEmail = authEmail.toLowerCase();

    if (authMode === 'signup') {
      if (!authEmail || !authPassword || !authName) return setAuthError('Sila lengkapkan maklumat.');
      if (db[lowerEmail]) return setAuthError('E-mel sudah berdaftar.');
      db[lowerEmail] = { name: authName, password: authPassword };
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(db));
      localStorage.setItem(SESSION_KEY, lowerEmail);
      setCurrentUser(lowerEmail);
    } else {
      const user = db[lowerEmail];
      if (!user || user.password !== authPassword) return setAuthError('E-mel atau kata laluan salah.');
      localStorage.setItem(SESSION_KEY, lowerEmail);
      setCurrentUser(lowerEmail);
    }
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const finalAmount = quickType === 'income' 
      ? Number(quickTonnage || 0) * Number(quickPrice || 0) 
      : Number(quickAmount || 0);

    const finalCategory = quickType === 'income' 
      ? 'Jualan FFB' 
      : (quickCategory === 'Lain-lain' && customCategoryName.trim() ? customCategoryName.trim() : quickCategory);

    const newTx = {
      id: Date.now(),
      kebunId: activeKebunId,
      type: quickType,
      category: finalCategory,
      amount: finalAmount,
      tonnage: quickType === 'income' ? Number(quickTonnage || 0) : null,
      pricePerTon: quickType === 'income' ? Number(quickPrice || 0) : null,
      date: quickDate,
      buyer: quickType === 'income' ? 'Koperasi Sawit Maju' : '',
      note: quickNote || (quickType === 'income' ? 'Hasil Sawit' : finalCategory)
    };
    setTransactions([newTx, ...transactions]);
    setShowQuickAdd(false);
    setQuickAmount('');
    setQuickTonnage('');
    setQuickPrice('');
    setQuickNote('');
    setCustomCategoryName('');
    setQuickDate(new Date().toISOString().split('T')[0]);
  };

  // --- FUNGSI TAMBAH DAN SELESAIKAN PERINGATAN ---
  const handleAddReminder = (e) => {
    e.preventDefault();
    const newReminder = {
      id: Date.now(),
      kebunId: activeKebunId,
      type: reminderType,
      date: reminderDate,
      note: reminderNote,
      status: 'pending'
    };
    setReminders([...reminders, newReminder]);
    setShowAddReminder(false);
    setReminderNote('');
  };

  const completeReminder = (id) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, status: 'completed' } : r));
  };

  const deleteKebun = (id, e) => {
    e.stopPropagation();
    if (kebunList.length <= 1) return alert('Anda mesti mempunyai sekurang-kurangnya satu ladang.');
    const updated = kebunList.filter(k => k.id !== id);
    setKebunList(updated);
    if (activeKebunId === id) setActiveKebunId(updated[0].id);
  };

  const startEditKebun = (k, e) => {
    e.stopPropagation();
    setEditingKebunId(k.id);
    setEditKebunName(k.name);
    setEditKebunArea(k.area || '120');
    setEditKebunTrees(k.trees || '3450');
  };

  const saveKebunName = (id, e) => {
    e.stopPropagation();
    setKebunList(kebunList.map(k => k.id === id ? { 
      ...k, 
      name: editKebunName, 
      area: editKebunArea, 
      trees: editKebunTrees 
    } : k));
    setEditingKebunId(null);
  };

  const handleCreateKebun = (e) => {
    e.preventDefault();
    if (!newKebunName) return;
    const newK = {
      id: Date.now(),
      name: newKebunName,
      blocks: ['Blok Utama'],
      area: newKebunArea ? `${newKebunArea}` : '50',
      trees: newKebunTrees ? Number(newKebunTrees).toLocaleString() : '1500',
      lastHarvest: 'Tiada rekod',
      status: 'Baik'
    };
    setKebunList([...kebunList, newK]);
    setActiveKebunId(newK.id);
    setShowAddKebun(false);
    setNewKebunName('');
    setNewKebunArea('');
    setNewKebunTrees('');
  };

  // Pengendali Eksport Laporan dengan Aliran Simulasi & Muat Turun Fail
  const handleExportReport = () => {
    setIsExporting(true);
    setExportSuccess(false);
    setExportStep('Menyusun rekod transaksi...');
    
    setTimeout(() => {
      setExportStep('Mengira data perbelanjaan & jualan...');
      setTimeout(() => {
        setExportStep('Membuat reka bentuk dokumen...');
        setTimeout(() => {
          const extension = exportFormat === 'pdf' ? 'pdf' : 'xlsx';
          const fileName = `Laporan_SawitTrack_${activeKebun.name.replace(/\s+/g, '_')}_${monthFilter.replace(/\s+/g, '_')}.${extension}`;
          
          setGeneratedFileName(fileName);
          setIsExporting(false);
          setExportSuccess(true);
          
          const titleText = `REKOD LAPORAN KEWANGAN - SAWITTRACK\n`;
          const metaText = `Nama Kebun: ${activeKebun.name}\nTarikh Eksport: ${new Date().toLocaleDateString('ms-MY')}\nSkop Data: ${exportScope === 'current' ? monthFilter : 'Semua Rekod'}\n\n`;
          const summaryText = `RINGKASAN KEWANGAN:\n------------------\nJumlah Pendapatan: ${formatRM(computedStats.income)}\nJumlah Perbelanjaan: ${formatRM(computedStats.expense)}\nJumlah Keuntungan Bersih: ${formatRM(computedStats.profit)}\nJumlah Tuaian: ${computedStats.totalTonnage} Tan FFB\n`;
          
          const blob = new Blob([titleText + metaText + summaryText], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 1200);
      }, 1000);
    }, 800);
  };

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
    setUnreadCount(0);
  };

  function formatRM(val) {
    return 'RM ' + Number(val || 0).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatFullMalayDate(dateStr) {
    if (!dateStr) return '-';
    try {
      const dateObj = new Date(dateStr);
      const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
      const malayMonths = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
      
      const dayName = days[dateObj.getDay()];
      const dayNum = dateObj.getDate();
      const monthName = malayMonths[dateObj.getMonth()];
      const year = dateObj.getFullYear();
      
      return `${dayNum} ${monthName} ${year}`;
    } catch (e) {
      return dateStr;
    }
  }

  function getCategoryIcon(category) {
    switch (category) {
      case 'Baja': return <Sprout size={16} className="text-[#3b5d30]" />;
      case 'Racun': return <Droplets size={16} className="text-red-500" />;
      case 'Upah': return <Users size={16} className="text-amber-500" />;
      case 'Baik Pulih': return <Wrench size={16} className="text-purple-500" />;
      case 'Minyak': return <Fuel size={16} className="text-sky-600" />;
      case 'Peralatan': return <Wrench size={16} className="text-pink-600" />;
      default: return <FileText size={16} className="text-stone-400" />;
    }
  }

  // --- INTEGRASI CORE GEMINI API DENGAN EXPONENTIAL BACKOFF RETRY ---
  const executeGeminiCall = async (promptText, systemInstructionText) => {
    const apiKey = ""; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{ parts: [{ text: promptText }] }],
      systemInstruction: { parts: [{ text: systemInstructionText }] }
    };

    let delay = 1000;
    for (let i = 0; i < 5; i++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const data = await response.json();
          const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (generatedText) {
            return generatedText;
          }
        }
      } catch (err) {
        // Gagal, akan dicuba semula mengikut delay eksponen
      }
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2;
    }
    throw new Error("Gagal berhubung dengan Penasihat AI selepas 5 kali percubaan. Sila semak sambungan internet.");
  };

  // Pengendali Penasihat AI Utama
  const callGeminiAdvisor = async (userQueryInput = '', featureType = 'general') => {
    setIsAiLoading(true);
    setAiError('');
    setAiResponse('');
    setSelectedAiFeature(featureType);

    let titleLabel = '✨ Penasihat AI SawitTrack';
    let systemInstruction = "Anda adalah 'SawitTrack AI Advisor' - pakar pertanian kelapa sawit pintar terulung di Malaysia yang berpandukan standard MPOB. Berikan nasihat yang terperinci, berstruktur dengan baik, profesional, dan mesra pekebun dalam Bahasa Melayu. Gunakan perenggan dan senarai yang kemas.";
    let finalPrompt = "";

    const statsText = `
      Data Ladang Semasa:
      - Nama Ladang: ${activeKebun.name}
      - Keluasan: ${activeKebun.area} Hektar
      - Jumlah Pokok: ${activeKebun.trees} pokok
      - Pendapatan Bulan Ini: ${formatRM(computedStats.income)}
      - Jumlah Tuaian Bulan Ini: ${computedStats.totalTonnage} Tan FFB
      - Perbelanjaan Bulan Ini: ${formatRM(computedStats.expense)}
        * Kos Baja: ${formatRM(computedStats.categories.baja)}
        * Kos Racun: ${formatRM(computedStats.categories.racun)}
        * Kos Upah Pekerja: ${formatRM(computedStats.categories.upah)}
        * Kos Baik Pulih: ${formatRM(computedStats.categories.baikPulih)}
    `;

    if (featureType === 'fertilizer') {
      titleLabel = '✨ Jadual Pembajaan Pintar AI';
      finalPrompt = `
        Berdasarkan maklumat berikut, rancang satu program & jadual pembajaan kelapa sawit yang komprehensif selama 12 bulan (pecahkan mengikut suku tahun atau bulan penting):
        ${statsText}
        Sila cadangkan jenis baja (NPK, organik, boron dll), kuantiti yang sesuai, kekerapan taburan, dan anggaran bajet yang perlu disediakan untuk kebun bersaiz ini.
      `;
    } else if (featureType === 'expenses') {
      titleLabel = '✨ Analisis Kos & Penjimatan AI';
      finalPrompt = `
        Lakukan analisis kewangan yang mendalam terhadap perbelanjaan kebun sawit saya dan berikan cadangan penjimatan kos:
        ${statsText}
        Berikan pecahan analisis peratusan perbelanjaan, kenal pasti bahagian yang terlalu tinggi, dan tawarkan sekurang-kurangnya 3 strategi konkrit untuk mengurangkan kos pembajaan atau pengurusan tanpa menjejaskan hasil tuaian FFB.
      `;
    } else if (featureType === 'yield_forecast') {
      titleLabel = '✨ Ramalan Hasil & Tuaian AI';
      finalPrompt = `
        Berdasarkan data tuaian semasa saya:
        ${statsText}
        Sila berikan ramalan hasil tuaian buah sawit (FFB) bagi 3 bulan akan datang. Sertakan juga tips pertanian ketepatan (precision farming) untuk meningkatkan berat tandan buah segar (tandan lebih berat dan berkualiti gred A).
      `;
    } else {
      titleLabel = '✨ Penasihat AI SawitTrack';
      finalPrompt = userQueryInput 
        ? `Soalan Pekebun: ${userQueryInput}\n\n${statsText}`
        : `Berikan pengenalan ringkas dan senaraikan 3 perkara utama yang boleh saya lakukan hari ini untuk meningkatkan hasil kebun sawit saya berdasarkan maklumat berikut:\n${statsText}`;
    }

    setAiTitle(titleLabel);

    try {
      const responseText = await executeGeminiCall(finalPrompt, systemInstruction);
      setAiResponse(responseText);
    } catch (err) {
      setAiError(err.message || "Gagal mendapatkan respons daripada Penasihat AI.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleRequestAiAdvice = (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    callGeminiAdvisor(aiQuery, 'general');
    setAiQuery('');
  };

  const generateDynamicNotification = async () => {
    setIsGeneratingNotification(true);
    
    const systemInstruction = "Anda adalah penyiar berita pasaran sawit & meteorologi pertanian Malaysia yang pantas. Hasilkan satu notifikasi amaran cuaca atau kemas kini harga pasaran FFB sawit terkini yang sangat realistik (berdasarkan iklim & trend pasaran Malaysia). Berikan jawapan dalam format JSON objek dengan kunci 'title' dan 'desc'. Berikan teks dalam Bahasa Melayu yang ringkas dan padat.";
    const prompt = `Hasilkan satu notifikasi baharu untuk ladang sawit bernama "${activeKebun.name}" yang terletak di Malaysia.`;

    try {
      const responseText = await executeGeminiCall(prompt, systemInstruction);
      let cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedNoti = JSON.parse(cleanedText);

      const newNoti = {
        id: Date.now(),
        title: parsedNoti.title || "✨ Amaran Cuaca Penting",
        desc: parsedNoti.desc || "Sistem AI mengesan kemungkinan hujan lebat di kawasan estet sawit anda.",
        date: "Baru Sahaja",
        unread: true,
        category: "ai"
      };

      setNotifications([newNoti, ...notifications]);
      setUnreadCount(prev => prev + 1);
    } catch (err) {
      const fallbackNoti = {
        id: Date.now(),
        title: "✨ Info Pasaran MPOB Terkini",
        desc: "Harga FFB zon tengah dilaporkan stabil pada kadar RM 830 - RM 850 se-Tan. Sesuai untuk jualan segera.",
        date: "Baru Sahaja",
        unread: true,
        category: "ai"
      };
      setNotifications([fallbackNoti, ...notifications]);
      setUnreadCount(prev => prev + 1);
    } finally {
      setIsGeneratingNotification(false);
    }
  };

  // --- ✨ FUNGSI JANA PERINGATAN AI GEMINI ✨ ---
  const generateAiReminders = async () => {
    setIsGeneratingReminders(true);
    const systemInstruction = "Anda pakar pengurusan ladang sawit. Berikan cadangan jadual penyelenggaraan dalam format JSON array yang tepat. Mesti mempunyai kunci: 'type' (sama ada 'Baja' atau 'Kait Buah'), 'date' (format YYYY-MM-DD, lebih kurang 1 ke 4 minggu dari sekarang), dan 'note' (sebab/syor ringkas dalam Bahasa Melayu). Hanya pulangkan JSON tulen, tiada teks lain.";
    const promptText = `Data ladang: Nama: ${activeKebun.name}, Keluasan: ${activeKebun.area} ha. Jana 2 peringatan penting: 1 jadual Tabur Baja, dan 1 jadual Kait Buah yang logik.`;

    try {
      const responseText = await executeGeminiCall(promptText, systemInstruction);
      let cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      const parsedArray = Array.isArray(parsed) ? parsed : (parsed.reminders || Object.values(parsed)[0] || []);

      const newReminders = parsedArray.map((item, index) => ({
        id: Date.now() + index,
        kebunId: activeKebunId,
        type: item.type === 'Baja' || item.type === 'Kait Buah' ? item.type : 'Lain-lain',
        date: item.date || new Date().toISOString().split('T')[0],
        note: item.note || 'Syor AI berpandukan profil ladang',
        status: 'pending'
      }));

      setReminders([...reminders, ...newReminders]);
    } catch (err) {
      setNotifications([{
        id: Date.now(),
        title: '✨ Ralat AI Peringatan',
        desc: 'Gagal menjana jadual. Sila cuba sebentar lagi.',
        date: 'Baru Sahaja',
        unread: true,
        category: 'ai'
      }, ...notifications]);
      setUnreadCount(prev => prev + 1);
      setShowNotifications(true);
    } finally {
      setIsGeneratingReminders(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
    setActiveTab('utama');
  };

  return (
    <div className="relative mx-auto flex h-screen max-w-md flex-col overflow-hidden bg-[#f4f7f3] font-sans shadow-2xl border-x border-stone-200">
      {!isAuth ? (
        /* PREMIUM MODERN SIGNIN/SIGNUP INTERFACE */
        <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-gradient-to-b from-[#f4f7f3] to-[#e4ebe2]">
          <div className="w-full bg-white rounded-[32px] p-8 shadow-xl border border-stone-100 space-y-6">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-16 h-16 bg-[#eef5ed] text-[#4c773e] rounded-full flex items-center justify-center shadow-inner">
                <Sprout size={36} />
              </div>
              <h2 className="text-2xl font-black text-stone-800 tracking-tight">Sawit<span className="text-[#4c773e]">Track</span></h2>
              <p className="text-xs text-stone-400 text-center">Aplikasi Pintar Pengurusan Kebun Sawit</p>
            </div>

            {authError && (
              <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-xl flex items-center gap-2 text-xs text-rose-600">
                <Info size={14} /> <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Nama Pekebun</label>
                  <input type="text" placeholder="Masukkan nama penuh" value={authName} onChange={e => setAuthName(e.target.value)} className="w-full mt-1 p-3 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-[#4c773e]" required />
                </div>
              )}
              <div>
                <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">E-mel Pengguna</label>
                <input type="email" placeholder="contoh@sawittrack.com" value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="w-full mt-1 p-3 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-[#4c773e]" required />
              </div>
              <div>
                <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Kata Laluan</label>
                <input type="password" placeholder="••••••••" value={authPassword} onChange={e => setAuthPassword(e.target.value)} className="w-full mt-1 p-3 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-[#4c773e]" required />
              </div>

              <button type="submit" className="w-full mt-2 py-3.5 bg-[#4c773e] hover:bg-[#3b5d30] text-white font-bold rounded-2xl text-sm transition-all shadow-md">
                {authMode === 'login' ? 'Log Masuk Kebun' : 'Daftar Akaun Baru'}
              </button>
            </form>

            <div className="text-center text-xs text-stone-400 border-t pt-4">
              {authMode === 'login' ? 'Pengguna baru? ' : 'Sudah mempunyai akaun? '}
              <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="text-[#4c773e] font-bold hover:underline">
                {authMode === 'login' ? 'Daftar di sini' : 'Log Masuk'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* HEADER BRANDING AREA */}
          <div className="bg-white px-5 pt-10 pb-4 border-b flex justify-between items-center relative z-40">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setShowKebunDropdown(!showKebunDropdown)}>
              <div className="bg-[#eef5ed] text-[#4c773e] p-2.5 rounded-2xl shadow-inner">
                <Sprout size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-stone-800 text-sm tracking-tight">{activeKebun.name}</span>
                  <ChevronDown size={14} className="text-stone-400" />
                </div>
                <p className="text-[10px] text-stone-400 font-medium">Urus lokasi & blok ladang</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setShowAddKebun(true)}
                className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center hover:bg-emerald-100 transition-colors"
                title="Tambah Kebun Baru"
              >
                <Plus size={18} />
              </button>
              
              <button 
                onClick={() => setShowNotifications(true)}
                className="p-2 text-stone-500 hover:bg-stone-50 rounded-full relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-rose-500 rounded-full text-[8px] font-black text-white flex items-center justify-center border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* DYNAMIC KEBUN OVERLAY MODAL MANAGER */}
          {showKebunDropdown && (
            <div className="absolute top-24 left-4 right-4 bg-white rounded-3xl shadow-2xl border p-4 z-50 space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Urus / Tukar Ladang</span>
                <button onClick={() => setShowKebunDropdown(false)} className="p-1 rounded-full hover:bg-stone-100 text-stone-500"><X size={16} /></button>
              </div>
              
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                {kebunList.map(k => (
                  <div 
                    key={k.id} 
                    onClick={() => { if (!editingKebunId) { setActiveKebunId(k.id); setShowKebunDropdown(false); } }} 
                    className={`p-3 rounded-2xl border transition-all ${activeKebunId === k.id ? 'bg-[#eef5ed] border-[#4c773e]/30 text-[#2d4a30] font-bold shadow-xs' : 'bg-stone-50 border-stone-100 hover:bg-stone-100/70 text-stone-700'}`}
                  >
                    {editingKebunId === k.id ? (
                      <div className="space-y-2" onClick={e => e.stopPropagation()}>
                        <input type="text" value={editKebunName} onChange={e => setEditKebunName(e.target.value)} className="w-full border p-2 text-xs rounded-xl focus:outline-[#4c773e]" placeholder="Nama Kebun" />
                        <div className="grid grid-cols-2 gap-2">
                          <input type="text" value={editKebunArea} onChange={e => setEditKebunArea(e.target.value)} className="border p-2 text-xs rounded-xl" placeholder="Keluasan" />
                          <input type="text" value={editKebunTrees} onChange={e => setEditKebunTrees(e.target.value)} className="border p-2 text-xs rounded-xl" placeholder="Bil. Pokok" />
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button onClick={() => setEditingKebunId(null)} className="px-2.5 py-1.5 text-[10px] text-stone-500 font-bold">Batal</button>
                          <button onClick={(e) => saveKebunName(k.id, e)} className="px-3.5 py-1.5 text-[10px] bg-[#4c773e] text-white font-bold rounded-lg shadow-sm">Simpan</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs block font-extrabold">{k.name}</span>
                          <span className="text-[10px] text-stone-400 font-medium mt-0.5 block">{k.area || '120'} ha · {k.trees || '3,450'} Pokok</span>
                        </div>
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button onClick={(e) => startEditKebun(k, e)} className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-white rounded-lg transition-colors" title="Ubah Nama"><Edit2 size={13} /></button>
                          <button onClick={(e) => deleteKebun(k.id, e)} className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-white rounded-lg transition-colors" title="Padam Kebun"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DYNAMIC MONTH + YEAR SELECTION DIALOGUE */}
          <div className="bg-white px-5 py-3 border-b flex justify-between items-center z-30">
            <div className="flex items-center gap-1.5">
              <Filter size={15} className="text-[#4c773e]" />
              <span className="text-xs font-semibold text-stone-600">
                Tapisan Semasa: <span className="font-extrabold text-[#4c773e]">{monthFilter}</span>
              </span>
            </div>
            <button 
              onClick={() => setShowFilterModal(true)} 
              className="flex items-center gap-1 bg-[#eef5ed] text-[#4c773e] hover:bg-emerald-100 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 shadow-2xs"
            >
              <span>Tukar Bulan/Tahun</span>
              <ChevronDown size={14} />
            </button>
          </div>

          {/* MAIN SCROLLABLE APP CONTAINER */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 pb-24 scrollbar-none">
            
            {/* TAB 1: UTAMA */}
            {activeTab === 'utama' && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-sm font-bold text-stone-700">Selamat pagi, Pekebun 👋</h2>
                  <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">{monthFilter}</span>
                </div>

                {/* AI ADVISOR BANNER */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-800 rounded-3xl p-5 text-white shadow-lg flex items-center justify-between border border-emerald-450 relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
                    <BrainCircuit size={150} />
                  </div>
                  <div className="space-y-1.5 z-10 max-w-[70%]">
                    <h4 className="text-xs font-black tracking-tight flex items-center gap-1 text-emerald-100 uppercase">
                      <Sparkles size={14} className="text-yellow-300 fill-yellow-300 animate-bounce" />
                      Penasihat Pintar AI
                    </h4>
                    <p className="text-[11px] opacity-90 leading-relaxed text-emerald-50 font-medium">
                      Dapatkan jadual pembajaan, ramalan hasil sawit, dan strategi penjimatan bajet khusus untuk kebun anda.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setShowAiAdvisor(true);
                      callGeminiAdvisor('', 'general');
                    }}
                    className="bg-white text-emerald-950 text-xs font-bold px-4 py-3 rounded-2xl shadow-md hover:bg-emerald-50 transition-all z-10 whitespace-nowrap active:scale-95 flex items-center gap-1 border border-emerald-100"
                  >
                    Tanya AI ✨
                  </button>
                </div>

                {/* METADATA SUMMARY CARD */}
                <div className="bg-[#3c5e31] rounded-3xl p-5 text-white shadow-md space-y-4 relative overflow-hidden">
                  <div className="flex justify-between items-center relative z-10">
                    <span className="text-sm font-bold tracking-tight">Ringkasan Ladang</span>
                    <span className="text-[10px] bg-white/10 px-2.5 py-1 rounded-lg border border-white/5">{activeKebun.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-white/10 text-emerald-100"><Layers size={18} /></div>
                      <div>
                        <p className="text-[10px] opacity-75">Keluasan</p>
                        <p className="text-xs font-black">{activeKebun.area || '120'} ha</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-white/10 text-emerald-100"><Sprout size={18} /></div>
                      <div>
                        <p className="text-[10px] opacity-75">Pokok Sawit</p>
                        <p className="text-xs font-black">{activeKebun.trees || '3,450'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ✨ MODUL JADUAL & PERINGATAN KEBUN BARU ✨ */}
                <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-xs space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-stone-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <CalendarClock size={16} className="text-[#4c773e]" />
                      Jadual & Peringatan
                    </h4>
                    <div className="flex gap-1.5">
                      <button
                        onClick={generateAiReminders}
                        disabled={isGeneratingReminders}
                        className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-3xs"
                      >
                        {isGeneratingReminders ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} className="fill-amber-200" />}
                        Syor AI ✨
                      </button>
                      <button
                        onClick={() => {
                          setReminderDate(new Date().toISOString().split('T')[0]);
                          setShowAddReminder(true);
                        }}
                        className="text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Plus size={12} /> Tambah
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {activeReminders.length === 0 ? (
                      <div className="text-center py-4 bg-stone-50 rounded-2xl border border-stone-100 border-dashed">
                        <p className="text-xs text-stone-400 font-medium">Tiada peringatan jadual buat masa ini.</p>
                      </div>
                    ) : (
                      activeReminders.map(r => (
                        <div key={r.id} className="flex justify-between items-center p-3 border border-stone-100 rounded-2xl bg-stone-50 hover:bg-stone-100 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl flex items-center justify-center ${r.type === 'Baja' ? 'bg-emerald-100 text-emerald-700' : r.type === 'Kait Buah' ? 'bg-amber-100 text-amber-700' : r.type === 'Meracun' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'}`}>
                              {r.type === 'Baja' ? <Sprout size={16} /> : r.type === 'Kait Buah' ? <Layers size={16} /> : r.type === 'Meracun' ? <Droplets size={16} /> : <CalendarClock size={16} />}
                            </div>
                            <div>
                              <h5 className="text-xs font-black text-stone-800">{r.type}</h5>
                              <p className="text-[10px] font-medium text-stone-500 mt-0.5">
                                <span className="font-bold text-[#4c773e]">{formatFullMalayDate(r.date)}</span>
                                {r.note && ` • ${r.note}`}
                              </p>
                            </div>
                          </div>
                          <button 
                            onClick={() => completeReminder(r.id)} 
                            className="p-1.5 text-stone-300 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                            title="Tandakan Selesai"
                          >
                            <CheckSquare size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* 📊 PIE/DONUT CHART DI DALAM RINGKASAN DASHBOARD */}
                <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
                  <h4 className="font-bold text-stone-800 text-xs uppercase tracking-wider">Agihan Perbelanjaan Kebun ({monthFilter})</h4>
                  <div className="flex items-center justify-between gap-4">
                    {/* SVG Donut/Pie Chart Representation */}
                    <div className="w-28 h-28 relative flex items-center justify-center flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f3f1" strokeWidth="4" />
                        
                        {/* Dynamic stroke dash offsets calculated on render */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#059669" strokeWidth="4.2" strokeDasharray={`${pieChartData[0]?.pct || 30} ${100 - (pieChartData[0]?.pct || 30)}`} strokeDashoffset="0" />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" strokeWidth="4.2" strokeDasharray={`${pieChartData[1]?.pct || 15} ${100 - (pieChartData[1]?.pct || 15)}`} strokeDashoffset={-(pieChartData[0]?.pct || 30)} />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="4.2" strokeDasharray={`${pieChartData[2]?.pct || 35} ${100 - (pieChartData[2]?.pct || 35)}`} strokeDashoffset={-((pieChartData[0]?.pct || 30) + (pieChartData[1]?.pct || 15))} />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#a855f7" strokeWidth="4.2" strokeDasharray={`${pieChartData[3]?.pct || 20} ${100 - (pieChartData[3]?.pct || 20)}`} strokeDashoffset={-((pieChartData[0]?.pct || 30) + (pieChartData[1]?.pct || 15) + (pieChartData[2]?.pct || 35))} />
                      </svg>
                      <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-[11px] font-black text-[#3c5e31] leading-none">Agihan</span>
                        <span className="text-[8px] text-stone-400 font-bold mt-0.5">RM Kos</span>
                      </div>
                    </div>

                    {/* Donut Chart Legend list */}
                    <div className="flex-1 space-y-1.5">
                      {pieChartData.map((seg, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: seg.color }} />
                            <span className="text-stone-600 font-bold truncate">{seg.label}</span>
                          </div>
                          <span className="font-extrabold text-stone-800 ml-2">{seg.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* TWO CARD VALUES: PENDAPATAN & PERBELANJAAN */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-xs space-y-1">
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Pendapatan</p>
                    <h4 className="text-base font-black text-stone-850">{formatRM(computedStats.income)}</h4>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-xs space-y-1">
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Perbelanjaan</p>
                    <h4 className="text-base font-black text-stone-850">{formatRM(computedStats.expense)}</h4>
                  </div>
                </div>

                {/* JUMLAH HASIL TUAIAN SPARKLINE */}
                <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-xs space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-stone-800 text-xs uppercase tracking-wider">Jumlah Hasil Tuaian</h4>
                    <span className="text-[10px] font-bold text-[#4c773e] flex items-center gap-0.5">Bulan Ini <ChevronDown size={12} /></span>
                  </div>
                  <h2 className="text-2xl font-black text-stone-800">{(computedStats.totalTonnage * 1000).toLocaleString()} kg</h2>
                </div>
              </>
            )}

            {/* TAB 2: PERBELANJAAN */}
            {activeTab === 'perbelanjaan' && (
              <>
                <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Jumlah Perbelanjaan (Bulan Ini)</span>
                      <h2 className="text-2xl font-black text-stone-800 mt-0.5">{formatRM(computedStats.expense)}</h2>
                    </div>
                  </div>
                </div>

                <button onClick={() => { setQuickType('expense'); setQuickCategory('Baja'); setShowQuickAdd(true); }} className="w-full py-3 bg-[#4c773e] text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-1 shadow-sm">
                  <Plus size={16} /> Tambah Perbelanjaan
                </button>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Senarai Perbelanjaan</h3>
                  {activeTransactions.filter(t => t.type === 'expense' && (monthFilter === 'Semua' || new Date(t.date).toLocaleString('ms-MY', { month: 'long', year: 'numeric' }) === monthFilter)).map(t => (
                    <div key={t.id} className="bg-white rounded-2xl p-4 border border-stone-100 flex justify-between items-center shadow-3xs">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-stone-50 rounded-xl">
                          {getCategoryIcon(t.category)}
                        </div>
                        <div>
                          <h4 className="text-xs font-extrabold text-stone-855">{t.note}</h4>
                          <p className="text-[10px] text-stone-400 font-semibold mt-0.5">{t.category} • {formatFullMalayDate(t.date)}</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-stone-800">RM {t.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* TAB 3: JUALAN */}
            {activeTab === 'jualan' && (
              <>
                <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl text-xs font-bold text-center">
                  <button onClick={() => setJualanSubTab('ringkasan')} className={`py-2 rounded-lg transition-all ${jualanSubTab === 'ringkasan' ? 'bg-white text-[#2d4a30] shadow-xs' : 'text-stone-500'}`}>Ringkasan</button>
                  <button onClick={() => setJualanSubTab('sejarah')} className={`py-2 rounded-lg transition-all ${jualanSubTab === 'sejarah' ? 'bg-white text-[#2d4a30] shadow-xs' : 'text-stone-500'}`}>Sejarah Jualan</button>
                </div>

                {jualanSubTab === 'ringkasan' ? (
                  <div className="space-y-4">
                    <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
                      <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Jumlah Jualan (Bulan Ini)</p>
                      <h2 className="text-2xl font-black text-stone-850 mt-0.5">{formatRM(computedStats.income)}</h2>
                    </div>

                    <button onClick={() => { setQuickType('income'); setQuickCategory('Jualan FFB'); setShowQuickAdd(true); }} className="w-full py-3 bg-[#4c773e] text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-1 shadow-sm">
                      <Plus size={16} /> Rekod Jualan Baru
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeTransactions.filter(t => t.type === 'income' && (monthFilter === 'Semua' || new Date(t.date).toLocaleString('ms-MY', { month: 'long', year: 'numeric' }) === monthFilter)).map(t => (
                      <div key={t.id} className="bg-white rounded-2xl p-4 border border-stone-100 shadow-xs space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] text-[#4c773e] font-extrabold">{formatFullMalayDate(t.date)}</p>
                            <h4 className="text-xs font-black text-stone-800 mt-1.5">Pembeli: {t.buyer || 'Koperasi Sawit'}</h4>
                          </div>
                          <span className="text-xs font-extrabold text-emerald-600">RM {t.amount.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* TAB 4: LAIN-LAIN */}
            {activeTab === 'lain_lain' && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-3xl border border-stone-100 flex items-center gap-3 shadow-3xs">
                  <div className="w-10 h-10 bg-[#4c773e] text-white font-bold rounded-full flex items-center justify-center uppercase">{currentUser?.[0] || 'N'}</div>
                  <div>
                    <h3 className="text-xs font-black text-stone-800">Sesi Pekebun</h3>
                    <p className="text-[10px] text-stone-400 mt-0.5">{currentUser}</p>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-stone-100 overflow-hidden shadow-3xs divide-y divide-stone-100">
                  <button onClick={() => { setShowPdfModal(true); setExportSuccess(false); }} className="w-full p-4 flex items-center justify-between text-left hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet size={18} className="text-emerald-700" />
                      <div>
                        <h4 className="text-xs font-bold text-stone-800">Jana PDF / Excel Laporan</h4>
                        <p className="text-[10px] text-stone-400">Muat turun penyata bulanan ladang</p>
                      </div>
                    </div>
                    <Download size={14} className="text-stone-300" />
                  </button>

                  <button onClick={() => setShowGuideModal(true)} className="w-full p-4 flex items-center justify-between text-left hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <HelpCircle size={18} className="text-blue-600" />
                      <div>
                        <h4 className="text-xs font-bold text-stone-800">Cara Penggunaan Aplikasi</h4>
                        <p className="text-[10px] text-stone-400">Ketahui cara urus kebun & jualan</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-stone-300" />
                  </button>
                </div>

                <button onClick={logout} className="w-full py-3 bg-rose-50 text-rose-600 font-bold text-xs rounded-2xl border border-rose-100 flex items-center justify-center gap-1.5 hover:bg-rose-100 transition-all shadow-xs">
                  <LogOut size={14} /> Log Keluar Sistem
                </button>
              </div>
            )}

          </div>

          {/* MODAL FILTRATION BULAN & TAHUN YANG INTERAKTIF */}
          {showFilterModal && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-end backdrop-blur-2xs">
              <div className="bg-white w-full rounded-t-[2.5rem] p-6 space-y-4 shadow-2xl max-h-[55vh] flex flex-col animate-in slide-in-from-bottom-20 duration-300">
                <div className="flex justify-between items-center pb-3 border-b border-stone-100 flex-shrink-0">
                  <h3 className="font-extrabold text-stone-800 text-sm flex items-center gap-1.5">
                    <Filter size={16} className="text-[#4c773e]" />
                    Pilih Bulan & Tahun Rekod
                  </h3>
                  <button onClick={() => setShowFilterModal(false)} className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto py-1 grid grid-cols-2 gap-2.5 scrollbar-none">
                  {availableMonths.map((pill) => (
                    <button
                      key={pill}
                      onClick={() => {
                        setMonthFilter(pill);
                        setShowFilterModal(false);
                      }}
                      className={"p-3.5 rounded-2xl text-xs font-bold border transition-all text-center " + (
                        monthFilter === pill
                          ? 'bg-[#4c773e] border-[#4c773e] text-white shadow-md'
                          : 'bg-stone-50 border-stone-100 hover:bg-stone-100 text-stone-700'
                      )}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODAL TAMBAH PERINGATAN (REMINDERS) BARU */}
          {showAddReminder && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-2xs">
              <form onSubmit={handleAddReminder} className="bg-white rounded-[28px] p-5 w-full space-y-3.5 shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                  <h3 className="font-bold text-stone-800 text-sm flex items-center gap-1.5">
                    <CalendarClock size={16} className="text-emerald-700" /> Set Peringatan
                  </h3>
                  <button type="button" onClick={() => setShowAddReminder(false)} className="p-1 rounded-full hover:bg-stone-100"><X size={16} /></button>
                </div>
                
                <div>
                  <label className="text-[9px] font-bold text-stone-400 uppercase">Jenis Tugasan</label>
                  <select value={reminderType} onChange={e => setReminderType(e.target.value)} className="w-full border p-2.5 rounded-xl text-xs mt-1 bg-white focus:outline-[#4c773e]">
                    <option value="Baja">🌱 Tabur Baja</option>
                    <option value="Kait Buah">⛏️ Kait Buah</option>
                    <option value="Meracun">💧 Meracun</option>
                    <option value="Lain-lain">📋 Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-stone-400 uppercase">Tarikh</label>
                  <input 
                    type="date" 
                    value={reminderDate} 
                    onChange={e => setReminderDate(e.target.value)} 
                    className="w-full mt-1 border p-2.5 rounded-xl text-xs bg-stone-50 font-bold text-[#4c773e] focus:outline-[#4c773e]" 
                    required 
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold text-stone-400 uppercase">Nota Tambahan</label>
                  <input type="text" value={reminderNote} onChange={e => setReminderNote(e.target.value)} placeholder="Cth: Blok A, Baja NPK Biru" className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" />
                </div>

                <button type="submit" className="w-full py-3 bg-[#4c773e] text-white text-xs font-bold rounded-xl mt-2 shadow-md hover:bg-[#3b5d30] transition-colors">
                  Simpan Jadual
                </button>
              </form>
            </div>
          )}

          {/* ✨ MODAL PENGALAMAN CHAT ADVISOR GEMINI AI ✨ */}
          {showAiAdvisor && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-2xs">
              <div className="bg-white rounded-[32px] w-full max-w-sm p-5 space-y-4 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-150">
                <div className="flex justify-between items-center pb-2.5 border-b border-stone-100 flex-shrink-0">
                  <h3 className="font-black text-stone-800 text-sm flex items-center gap-1.5">
                    <Sparkles size={16} className="text-emerald-600 fill-emerald-100 animate-pulse" />
                    {aiTitle}
                  </h3>
                  <button onClick={() => setShowAiAdvisor(false)} className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500"><X size={18} /></button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button 
                    onClick={() => callGeminiAdvisor('', 'fertilizer')}
                    disabled={isAiLoading}
                    className={`py-2 px-1 rounded-xl font-bold text-[9px] border transition-all text-center ${selectedAiFeature === 'fertilizer' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-3xs' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
                  >
                    ✨ Jadual Baja
                  </button>
                  <button 
                    onClick={() => callGeminiAdvisor('', 'expenses')}
                    disabled={isAiLoading}
                    className={`py-2 px-1 rounded-xl font-bold text-[9px] border transition-all text-center ${selectedAiFeature === 'expenses' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-3xs' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
                  >
                    ✨ Analisis Kos
                  </button>
                  <button 
                    onClick={() => callGeminiAdvisor('', 'yield_forecast')}
                    disabled={isAiLoading}
                    className={`py-2 px-1 rounded-xl font-bold text-[9px] border transition-all text-center ${selectedAiFeature === 'yield_forecast' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-3xs' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
                  >
                    ✨ Ramal Tuaian
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-none min-h-[180px] max-h-[40vh]">
                  {isAiLoading ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-3">
                      <Loader2 size={32} className="text-emerald-700 animate-spin" />
                      <p className="text-xs text-stone-400 font-bold animate-pulse">Sistem AI sedang merumus data anda...</p>
                    </div>
                  ) : aiError ? (
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-3 text-xs text-rose-600 flex gap-2">
                      <Info size={14} className="flex-shrink-0 mt-0.5" />
                      <p>{aiError}</p>
                    </div>
                  ) : aiResponse ? (
                    <div className="text-xs text-stone-700 leading-relaxed bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 whitespace-pre-wrap font-medium">
                      {aiResponse}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-stone-400 text-xs space-y-2">
                      <Sparkles size={36} className="mx-auto text-emerald-300 mb-2 fill-emerald-50" />
                      <p>Pilih salah satu butang analisis di atas atau taip soalan tersendiri di bawah.</p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleRequestAiAdvice} className="space-y-2 border-t border-stone-100 pt-3 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={aiQuery}
                      onChange={e => setAiQuery(e.target.value)}
                      placeholder="Tanya soalan pertanian..."
                      className="flex-1 border border-stone-200 bg-stone-50 p-2.5 rounded-xl text-xs focus:outline-[#4c773e] text-stone-850"
                    />
                    <button type="submit" disabled={isAiLoading} className="bg-[#4c773e] text-white p-2.5 rounded-xl hover:bg-[#3b5d30] shadow-sm"><Send size={14} /></button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL PANEL NOTIFIKASI PINTAR */}
          {showNotifications && (
            <div className="absolute inset-0 bg-black/60 z-50 flex justify-end animate-in fade-in duration-200">
              <div className="w-5/6 bg-white h-full p-5 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
                <div className="flex justify-between items-center pb-3 border-b flex-shrink-0">
                  <h3 className="font-extrabold text-stone-800 text-sm flex items-center gap-2">
                    <Bell size={18} className="text-[#4c773e]" />
                    Notifikasi Ladang
                  </h3>
                  <button onClick={() => setShowNotifications(false)} className="p-1.5 rounded-full hover:bg-stone-100"><X size={18} /></button>
                </div>

                <div className="py-2.5 flex-shrink-0">
                  <button 
                    onClick={generateDynamicNotification}
                    disabled={isGeneratingNotification}
                    className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-2 transition-all hover:brightness-105 active:scale-95"
                  >
                    {isGeneratingNotification ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Menjana Berita AI...</span>
                      </>
                    ) : (
                      <>
                        <BrainCircuit size={14} />
                        <span>✨ Jana Info Cuaca & Harga AI</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto py-2 space-y-3.5 scrollbar-none">
                  {notifications.map(noti => (
                    <div 
                      key={noti.id} 
                      className={`p-3.5 rounded-2xl border transition-all ${
                        noti.unread 
                          ? 'bg-[#eef5ed]/50 border-[#4c773e]/20 shadow-2xs' 
                          : 'bg-white border-stone-100 opacity-70'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[10px] font-extrabold text-stone-400">{noti.date}</span>
                        {noti.unread && <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />}
                      </div>
                      <h4 className="text-xs font-black text-stone-800 mt-1 flex items-center gap-1">
                        {noti.category === 'ai' && <Sparkles size={12} className="text-amber-500 fill-amber-100" />}
                        {noti.title}
                      </h4>
                      <p className="text-[10px] text-stone-500 leading-normal mt-1 font-medium">{noti.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t pt-3 flex-shrink-0">
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="w-full py-2.5 bg-[#eef5ed] text-[#4c773e] hover:bg-emerald-100 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1"
                    >
                      <Check size={14} /> Tandakan Semua Dibaca
                    </button>
                  )}
                  <button onClick={() => setShowNotifications(false)} className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition-all">
                    Tutup Notifikasi
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ADD KEBUN MODAL PANEL */}
          {showAddKebun && (
            <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-6 backdrop-blur-2xs">
              <div className="bg-white rounded-3xl p-5 w-full text-left space-y-4 shadow-2xl animate-in zoom-in-95 duration-150">
                <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                  <h3 className="font-bold text-stone-800 text-sm">Daftar Kebun / Sektor Baru</h3>
                  <button onClick={() => setShowAddKebun(false)} className="p-1 rounded-full hover:bg-stone-100"><X size={16} /></button>
                </div>
                <form onSubmit={handleCreateKebun} className="space-y-3.5">
                  <div>
                    <label className="text-[10px] font-bold text-stone-400 uppercase">Nama Kebun / Lot</label>
                    <input type="text" value={newKebunName} onChange={e => setNewKebunName(e.target.value)} placeholder="Masukkan nama kebun" className="w-full mt-1 p-2.5 border rounded-xl text-xs" required />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Keluasan (Hektar)</label>
                      <input type="number" value={newKebunArea} onChange={e => setNewKebunArea(e.target.value)} placeholder="Cth: 120" className="w-full mt-1 p-2.5 border rounded-xl text-xs" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Bilangan Pokok</label>
                      <input type="number" value={newKebunTrees} onChange={e => setNewKebunTrees(e.target.value)} placeholder="Cth: 3450" className="w-full mt-1 p-2.5 border rounded-xl text-xs" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-3 bg-[#4c773e] text-white text-xs font-bold rounded-xl mt-2 shadow-md">Daftar Kebun</button>
                </form>
              </div>
            </div>
          )}

          {/* MODAL JANA PDF/EXCEL LAPORAN - FULLY FUNCTIONAL */}
          {showPdfModal && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-2xs">
              <div className="bg-white rounded-[32px] w-full max-w-sm p-6 space-y-4 shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150">
                <div className="flex justify-between items-center pb-3 border-b border-stone-100 flex-shrink-0">
                  <h3 className="font-extrabold text-stone-800 text-sm flex items-center gap-1.5">
                    <FileSpreadsheet size={18} className="text-emerald-700" />
                    Jana Laporan Kewangan
                  </h3>
                  <button onClick={() => setShowPdfModal(false)} className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500">
                    <X size={18} />
                  </button>
                </div>

                {isExporting ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-3">
                    <Loader2 size={36} className="text-emerald-700 animate-spin" />
                    <p className="text-xs font-bold text-stone-600">{exportStep}</p>
                    <div className="w-full bg-stone-100 rounded-full h-1.5 max-w-[200px] overflow-hidden">
                      <div className="bg-[#4c773e] h-1.5 rounded-full animate-pulse w-2/3"></div>
                    </div>
                  </div>
                ) : exportSuccess ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-12 h-12 bg-emerald-100 text-[#4c773e] rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 size={28} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-stone-800">Laporan Berjaya Dijana!</h4>
                      <p className="text-[10px] text-stone-400">Fail <span className="font-mono font-bold text-stone-600">{generatedFileName}</span> telah dimuat turun.</p>
                    </div>
                    <button 
                      onClick={() => {
                        setExportSuccess(false);
                        setShowPdfModal(false);
                      }} 
                      className="w-full py-2.5 bg-[#4c773e] hover:bg-[#3b5d30] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                    >
                      Selesai
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 overflow-y-auto pr-1 scrollbar-none text-xs">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Format Fail</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => setExportFormat('pdf')}
                          className={`p-3 rounded-xl border flex items-center justify-center gap-1.5 font-bold transition-all ${exportFormat === 'pdf' ? 'border-red-500 bg-red-50 text-red-700' : 'border-stone-100 bg-stone-50 text-stone-600'}`}
                        >
                          <FileText size={14} /> Dokumen PDF
                        </button>
                        <button 
                          onClick={() => setExportFormat('excel')}
                          className={`p-3 rounded-xl border flex items-center justify-center gap-1.5 font-bold transition-all ${exportFormat === 'excel' ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-stone-100 bg-stone-50 text-stone-600'}`}
                        >
                          <FileSpreadsheet size={14} /> Fail Excel
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Skop Data Tapisan</label>
                      <select 
                        value={exportScope} 
                        onChange={e => setExportScope(e.target.value)}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-[#4c773e]"
                      >
                        <option value="current">Bulan Semasa ({monthFilter})</option>
                        <option value="all">Semua Rekod Sejarah</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Pilih Ladang Terlibat</label>
                      <select 
                        value={exportKebunId} 
                        onChange={e => setExportKebunId(Number(e.target.value))}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-[#4c773e]"
                      >
                        <option value={activeKebunId}>{activeKebun.name} (Semasa)</option>
                        <option value="all">Semua Ladang Saya</option>
                      </select>
                    </div>

                    <div className="bg-stone-50 rounded-2xl p-3 border border-stone-150 space-y-1.5 text-[10px]">
                      <span className="font-extrabold text-stone-500 uppercase block">Standard Format MPOB</span>
                      <p className="text-stone-600 font-medium">Laporan merangkumi berat hasil jualan (tonnage), harga purata pasaran, kos baja harian, serta upah pemotong buah sawit.</p>
                    </div>

                    <button 
                      onClick={handleExportReport}
                      className="w-full py-3 bg-[#4c773e] hover:bg-[#3b5d30] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
                    >
                      <Download size={14} /> Mulakan Eksport Laporan
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODAL PANDUAN CARA PENGGUNAAN APLIKASI - FULLY FUNCTIONAL */}
          {showGuideModal && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-2xs">
              <div className="bg-white rounded-[32px] w-full max-w-sm p-6 space-y-4 shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-in zoom-in-95 duration-150">
                <div className="flex justify-between items-center pb-3 border-b border-stone-100 flex-shrink-0">
                  <h3 className="font-extrabold text-stone-850 text-sm flex items-center gap-1.5">
                    <HelpCircle size={18} className="text-blue-600" />
                    Panduan Penggunaan
                  </h3>
                  <button onClick={() => setShowGuideModal(false)} className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500">
                    <X size={18} />
                  </button>
                </div>

                <div className="flex gap-1 border-b pb-2 sticky top-0 bg-white z-10 overflow-x-auto scrollbar-none flex-shrink-0">
                  {['asas', 'transaksi', 'pintar_ai'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setGuideTab(tab)}
                      className={`px-3 py-1.5 rounded-full font-bold text-[10px] whitespace-nowrap transition-all ${
                        guideTab === tab 
                          ? 'bg-emerald-50 text-[#4c773e] border border-emerald-200/55' 
                          : 'bg-stone-50 text-stone-400 border border-transparent hover:bg-stone-100/50'
                      }`}
                    >
                      {tab === 'asas' ? 'Asas Kebun' : tab === 'transaksi' ? 'Rekod Transaksi' : 'Kelebihan AI'}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs text-stone-600 scrollbar-none py-1">
                  {guideTab === 'asas' && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-stone-800 text-xs flex items-center gap-1.5">
                          <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[10px] font-black">1</span>
                          Daftar Kebun Sawit Baru
                        </h4>
                        <p className="pl-6.5 text-[11px] leading-relaxed text-stone-500">
                          Tekan ikon hijau <strong className="text-emerald-700 font-bold">(+)</strong> di atas kanan sebelah loceng untuk memasukkan butiran keluasan kebun (Hektar) & anggaran jumlah pokok sawit.
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-stone-800 text-xs flex items-center gap-1.5">
                          <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[10px] font-black">2</span>
                          Urus Banyak Ladang
                        </h4>
                        <p className="pl-6.5 text-[11px] leading-relaxed text-stone-500">
                          Klik nama ladang semasa di sebelah kiri atas untuk bertukar ke ladang lain secara pantas. Di situ juga anda boleh mengedit butiran atau memadam ladang lama.
                        </p>
                      </div>
                    </div>
                  )}

                  {guideTab === 'transaksi' && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-stone-800 text-xs flex items-center gap-1.5">
                          <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[10px] font-black">1</span>
                          Kira & Simpan Jualan FFB
                        </h4>
                        <p className="pl-6.5 text-[11px] leading-relaxed text-stone-500">
                          Tekan butang <strong className="text-emerald-700 font-bold">(+)</strong> besar di tengah bawah. Masukkan berat dalam <strong>Tan</strong> dan harga se-Tan semasa. Sistem akan mengira automatik jualan FFB anda.
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-stone-800 text-xs flex items-center gap-1.5">
                          <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[10px] font-black">2</span>
                          Pecahan Kategori Belanja
                        </h4>
                        <p className="pl-6.5 text-[11px] leading-relaxed text-stone-500">
                          Pilih "Perbelanjaan" dan tentukan kategori belanjawan seperti <strong>Baja, Racun, Upah, Minyak</strong> untuk mendapatkan carta agihan kos harian yang tepat.
                        </p>
                      </div>
                    </div>
                  )}

                  {guideTab === 'pintar_ai' && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-[#4c773e] text-xs flex items-center gap-1.5">
                          <Sparkles size={14} className="text-yellow-500 fill-yellow-200" />
                          Gunakan Penasihat AI Sawit
                        </h4>
                        <p className="pl-6 text-[11px] leading-relaxed text-stone-500">
                          Dapatkan syor pembajaan berpandukan keluasan tanah anda, analisis kesihatan tanah, ramalan harga FFB semasa, serta rawatan pencegahan serangga perosak dengan menanyakan soalan kepada bot AI SawitTrack.
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-stone-800 text-xs flex items-center gap-1.5">
                          <Bell size={14} className="text-amber-500" />
                          Makluman & Notifikasi AI
                        </h4>
                        <p className="pl-6 text-[11px] leading-relaxed text-stone-500">
                          Sentiasa perhatikan notifikasi berikon loceng di atas untuk mendapatkan amaran awal seperti ramalan hujan lebat (kurangkan pembajaan) & promosi harga baja terkini.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-stone-100 pt-3 flex-shrink-0">
                  <button 
                    onClick={() => setShowGuideModal(false)}
                    className="w-full py-2.5 bg-[#4c773e] hover:bg-[#3b5d30] text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                  >
                    Saya Faham, Tutup Bantuan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* QUICK ADD FLOATING MODAL FORM SYSTEM */}
          {showQuickAdd && (
            <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-2xs">
              <form onSubmit={handleQuickAdd} className="bg-white rounded-[28px] p-5 w-full space-y-3.5 shadow-2xl animate-in slide-in-from-bottom-8 duration-200">
                <div className="flex justify-between items-center pb-1.5 border-b">
                  <h3 className="font-bold text-stone-800 text-sm">Tambah Rekod ({quickType === 'income' ? 'Jualan' : 'Belanja'})</h3>
                  <button type="button" onClick={() => setShowQuickAdd(false)} className="p-1 rounded-full hover:bg-stone-100"><X size={16} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl text-xs font-bold text-center">
                  <button type="button" onClick={() => { setQuickType('income'); setQuickCategory('Jualan FFB'); }} className={`py-1.5 rounded-lg ${quickType === 'income' ? 'bg-white text-[#2d4a30] shadow-sm' : 'text-stone-400'}`}>Pendapatan</button>
                  <button type="button" onClick={() => { setQuickType('expense'); setQuickCategory('Baja'); }} className={`py-1.5 rounded-lg ${quickType === 'expense' ? 'bg-white text-stone-800 shadow-sm' : 'text-stone-400'}`}>Perbelanjaan</button>
                </div>

                {quickType === 'income' ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] font-bold text-stone-400 uppercase">Berat (Tan)</label>
                        <input type="number" step="0.01" value={quickTonnage} onChange={e => setQuickTonnage(e.target.value)} className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" required />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-stone-400 uppercase">Harga Per Tan (RM)</label>
                        <input type="number" value={quickPrice} onChange={e => setQuickPrice(e.target.value)} className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" required />
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-stone-400 uppercase">Jumlah Amaun Akhir (RM)</label>
                      <input type="number" value={quickAmount} onChange={e => setQuickAmount(e.target.value)} placeholder="Masukkan amaun keseluruhan" className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" required />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="text-[9px] font-bold text-stone-400 uppercase">Kategori Perbelanjaan</label>
                      <select value={quickCategory} onChange={e => setQuickCategory(e.target.value)} className="w-full border p-2.5 rounded-xl text-xs mt-1 bg-white focus:outline-[#4c773e]">
                        <option value="Baja">Baja</option>
                        <option value="Racun">Racun</option>
                        <option value="Upah">Upah</option>
                        <option value="Baik Pulih">Baik Pulih</option>
                        <option value="Minyak">Minyak (Mesin/Diesel)</option>
                        <option value="Peralatan">Peralatan Kebun</option>
                        <option value="Lain-lain">Lain-lain</option>
                      </select>
                    </div>

                    {/* Kotak teks tambahan untuk menamakan kategori sendiri apabila memilih 'Lain-lain' */}
                    {quickCategory === 'Lain-lain' && (
                      <div>
                        <label className="text-[9px] font-bold text-stone-400 uppercase">Nama Kategori Kustom</label>
                        <input 
                          type="text" 
                          placeholder="Cth: Cukai Tanah / Makan Minum" 
                          value={customCategoryName} 
                          onChange={e => setCustomCategoryName(e.target.value)} 
                          className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" 
                          required 
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[9px] font-bold text-stone-400 uppercase">Amaun (RM)</label>
                      <input type="number" value={quickAmount} onChange={e => setQuickAmount(e.target.value)} className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" required />
                    </div>
                  </>
                )}

                {/* PILEHAN TARIKH INTERAKTIF HARI, BULAN & TAHUN */}
                <div>
                  <label className="text-[9px] font-bold text-stone-400 uppercase">Tarikh Rekod (Hari, Bulan & Tahun)</label>
                  <input 
                    type="date" 
                    value={quickDate} 
                    onChange={e => setQuickDate(e.target.value)} 
                    className="w-full mt-1 border p-2.5 rounded-xl text-xs bg-stone-50 font-bold text-[#4c773e] focus:outline-[#4c773e]" 
                    required 
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold text-stone-400 uppercase">Catatan / Nota</label>
                  <input type="text" value={quickNote} onChange={e => setQuickNote(e.target.value)} placeholder="Cth: Pembelian barang/aktiviti" className="w-full border p-2.5 rounded-xl text-xs mt-1 focus:outline-[#4c773e]" />
                </div>

                <button type="submit" className="w-full py-3 bg-[#4c773e] text-white text-xs font-bold rounded-xl mt-2 shadow-md">Simpan Transaksi</button>
              </form>
            </div>
          )}

          {/* FIXED BOTTOM 4-TAB NAVIGATION BAR */}
          <div className="absolute bottom-0 w-full bg-white border-t p-2 pb-4 flex justify-around items-center text-stone-400 z-40">
            <button onClick={() => setActiveTab('utama')} className={`flex flex-col items-center gap-1 w-12 transition-all ${activeTab === 'utama' ? 'text-[#4c773e]' : ''}`}>
              <Home size={18} className={activeTab === 'utama' ? 'stroke-[2.5]' : ''} />
              <span className="text-[9px] font-bold">Utama</span>
            </button>
            <button onClick={() => setActiveTab('perbelanjaan')} className={`flex flex-col items-center gap-1 w-12 transition-all ${activeTab === 'perbelanjaan' ? 'text-[#4c773e]' : ''}`}>
              <Wallet size={18} className={activeTab === 'perbelanjaan' ? 'stroke-[2.5]' : ''} />
              <span className="text-[9px] font-bold">Belanja</span>
            </button>
            
            {/* CENTRAL INTERACTIVE QUICK ADD ACTION ELEMENT */}
            <div className="relative -top-4">
              <button onClick={() => setShowQuickAdd(true)} className="w-12 h-12 bg-[#4c773e] hover:bg-[#3b5d30] text-white rounded-full flex items-center justify-center shadow-lg transform transition-all active:scale-95 border-4 border-white">
                <Plus size={22} strokeWidth={3} />
              </button>
            </div>

            <button onClick={() => setActiveTab('jualan')} className={`flex flex-col items-center gap-1 w-12 transition-all ${activeTab === 'jualan' ? 'text-[#4c773e]' : ''}`}>
              <CalendarDays size={18} className={activeTab === 'jualan' ? 'stroke-[2.5]' : ''} />
              <span className="text-[9px] font-bold">Jualan</span>
            </button>
            <button onClick={() => setActiveTab('lain_lain')} className={`flex flex-col items-center gap-1 w-12 transition-all ${activeTab === 'lain_lain' ? 'text-[#4c773e]' : ''}`}>
              <Settings size={18} className={activeTab === 'lain_lain' ? 'stroke-[2.5]' : ''} />
              <span className="text-[9px] font-bold">Lain-lain</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}