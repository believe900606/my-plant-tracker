import React, { useState, useEffect } from 'react';
import {
  Sprout, Leaf, BookOpen, BookMarked, Plus, Trash2, ExternalLink,
  Calendar, Droplets, Search, RefreshCw, CheckCircle2, Bell, Sun, Moon, FlaskConical, Scissors
} from 'lucide-react';

// ★ 已填入你的 Google Apps Script 網頁應用程式網址
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw6Hxvv_rRl5SG-S4t_VCMR_MzT8VhtmGUlj5SwWu0uh3Bp7qawmboX4uloUuGRoTw/exec";

const SEED_CATEGORIES = ['蔬菜類', '水果類', '香草類', '水耕芽菜', '花卉觀葉', '其他'];
const PLANT_STATUS = ['播種/催芽中', '育苗期', '生長期', '可採收', '已結束'];
const GROW_METHODS = ['水耕', '土耕', '混合/半水耕', '其他'];

// 產生本地 ISO 時間字串（YYYY-MM-DDTHH:mm:00）
const getFutureDateTime = (daysOffset = 0, hour = 9, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mi = String(minute).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:00`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('plants'); // plants | seeds | guides | articles
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [showLightPanel, setShowLightPanel] = useState(false);

  // --- 植物燈時間設定（保存在本機）---
  const [lightOnTime, setLightOnTime] = useState(() => localStorage.getItem('lightOnTime') || '08:00');
  const [lightOffTime, setLightOffTime] = useState(() => localStorage.getItem('lightOffTime') || '20:00');
  const [repeatDays, setRepeatDays] = useState(() => Number(localStorage.getItem('repeatDays')) || 90);

  // --- 資料狀態 ---
  const [plants, setPlants] = useState(() => JSON.parse(localStorage.getItem('plants')) || [
    { id: '1', name: '小麥草', category: '水耕芽菜', startDate: '2026-12-20', status: '生長期', method: '水耕 / EM菌水', notes: '每日換水一次，預計第7天採收' },
    { id: '2', name: '檸檬羅勒', category: '香草類', startDate: '2026-12-10', status: '育苗期', method: '土耕 / 植物燈', notes: '放在窗邊搭配補光燈' }
  ]);

  const [seeds, setSeeds] = useState(() => JSON.parse(localStorage.getItem('seeds')) || [
    { id: '1', name: '貓薄荷種子', category: '香草類', quantity: '2包', purchaseDate: '2026-12-01', notes: '蔬菜之家購入' },
    { id: '2', name: '有機綠豆', category: '水耕芽菜', quantity: '1袋', purchaseDate: '2026-12-15', notes: '發芽率很高' },
    { id: '3', name: '小番茄種子', category: '水果類', quantity: '1包', purchaseDate: '2026-11-20', notes: '預計春天播種' }
  ]);

  const [guides, setGuides] = useState(() => JSON.parse(localStorage.getItem('guides')) || [
    { id: '1', plantName: '小麥草 / 綠豆芽', method: '水耕', title: '室內水耕催芽與EM菌比例筆記', url: 'https://example.com', date: '2026-12-25', notes: '前2天避光保濕催芽，出芽後照植物燈，每天換水避免發霉。' }
  ]);

  const [articles, setArticles] = useState(() => JSON.parse(localStorage.getItem('articles')) || [
    { id: '1', title: '陽台與室內植物燈挑選心得', url: 'https://example.com', tag: '設備推薦', date: '2026-12-22', notes: '全光譜燈具對育苗期的幫助很大' }
  ]);

  // --- 篩選狀態 ---
  const [selectedSeedCategory, setSelectedSeedCategory] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [guideSearch, setGuideSearch] = useState('');

  // --- 表單狀態 ---
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlant, setNewPlant] = useState({ name: '', category: '蔬菜類', startDate: new Date().toISOString().split('T')[0], status: '播種/催芽中', method: '', notes: '' });
  const [newSeed, setNewSeed] = useState({ name: '', category: '蔬菜類', quantity: '', purchaseDate: new Date().toISOString().split('T')[0], notes: '' });
  const [newGuide, setNewGuide] = useState({ plantName: '', method: '水耕', title: '', url: '', notes: '' });
  const [newArticle, setNewArticle] = useState({ title: '', url: '', tag: '種植心得', notes: '' });

  // 儲存到本機快取
  useEffect(() => { localStorage.setItem('plants', JSON.stringify(plants)); }, [plants]);
  useEffect(() => { localStorage.setItem('seeds', JSON.stringify(seeds)); }, [seeds]);
  useEffect(() => { localStorage.setItem('guides', JSON.stringify(guides)); }, [guides]);
  useEffect(() => { localStorage.setItem('articles', JSON.stringify(articles)); }, [articles]);
  useEffect(() => { localStorage.setItem('lightOnTime', lightOnTime); }, [lightOnTime]);
  useEffect(() => { localStorage.setItem('lightOffTime', lightOffTime); }, [lightOffTime]);
  useEffect(() => { localStorage.setItem('repeatDays', String(repeatDays)); }, [repeatDays]);

  const showToast = (msg) => {
    setSyncMessage(msg);
    setTimeout(() => setSyncMessage(''), 2800);
  };

  // 從 Google 試算表讀取資料
  const fetchFromSheet = async () => {
    if (!GOOGLE_SCRIPT_URL) return;
    setIsSyncing(true);
    try {
      const res = await fetch(GOOGLE_SCRIPT_URL);
      const data = await res.json();
      if (data.plants) setPlants(data.plants);
      if (data.seeds) setSeeds(data.seeds);
      if (data.guides) setGuides(data.guides);
      if (data.articles) setArticles(data.articles);
      showToast('已與試算表同步');
    } catch (err) {
      console.error('同步失敗:', err);
      showToast('同步失敗，請檢查網址與權限');
    }
    setIsSyncing(false);
  };

  // 寫入 Google 試算表（使用 text/plain 提高相容性）
  const syncToSheet = async (action, sheetName, itemData) => {
    if (!GOOGLE_SCRIPT_URL) return;
    setIsSyncing(true);
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, sheetName, data: itemData })
      });
      showToast('已送出同步至試算表');
    } catch (err) {
      console.error('寫入失敗:', err);
      showToast('同步失敗，請稍後再試');
    }
    setIsSyncing(false);
  };

  // 新增 Google 日曆提醒
  const addCalendarReminder = async ({ title, startTime, repeatDaily = false, days = 1, description = '' }) => {
    if (!GOOGLE_SCRIPT_URL) {
      alert('請先設定 GOOGLE_SCRIPT_URL');
      return;
    }
    setIsSyncing(true);
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'addCalendar',
          sheetName: 'Plants',
          data: {
            title,
            startTime,
            repeatDaily,
            repeatDays: days,
            description,
            durationMinutes: 15
          }
        })
      });
      showToast(`已送出日曆提醒：${title}`);
    } catch (err) {
      console.error('日曆新增失敗:', err);
      showToast('日曆新增失敗，請確認授權');
    }
    setIsSyncing(false);
  };

  // 一次建立植物燈開燈＋關燈的每日重複提醒
  const handleScheduleLight = async () => {
    const [onH, onM] = lightOnTime.split(':').map(Number);
    const [offH, offM] = lightOffTime.split(':').map(Number);

    await addCalendarReminder({
      title: '💡 開啟植物燈',
      startTime: getFutureDateTime(1, onH, onM),
      repeatDaily: true,
      days: repeatDays,
      description: `植物燈每日開燈提醒（共設定重複 ${repeatDays} 天）`
    });

    await addCalendarReminder({
      title: '🌙 關閉植物燈',
      startTime: getFutureDateTime(1, offH, offM),
      repeatDaily: true,
      days: repeatDays,
      description: `植物燈每日關燈提醒（共設定重複 ${repeatDays} 天）`
    });

    showToast(`已建立植物燈開關提醒 (${lightOnTime} / ${lightOffTime})`);
    setShowLightPanel(false);
  };

  useEffect(() => {
    fetchFromSheet();
  }, []);

  const getDaysPlanted = (dateStr) => {
    const start = new Date(dateStr);
    const today = new Date();
    const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? `第 ${diff + 1} 天` : '預計播種';
  };

  // 新增項目處理
  const handleAddPlant = (e) => {
    e.preventDefault();
    const item = { ...newPlant, id: Date.now().toString() };
    setPlants([item, ...plants]);
    syncToSheet('add', 'Plants', item);
    setNewPlant({ name: '', category: '蔬菜類', startDate: new Date().toISOString().split('T')[0], status: '播種/催芽中', method: '', notes: '' });
    setShowAddForm(false);
  };

  const handleAddSeed = (e) => {
    e.preventDefault();
    const item = { ...newSeed, id: Date.now().toString() };
    setSeeds([item, ...seeds]);
    syncToSheet('add', 'Seeds', item);
    setNewSeed({ name: '', category: '蔬菜類', quantity: '', purchaseDate: new Date().toISOString().split('T')[0], notes: '' });
    setShowAddForm(false);
  };

  const handleAddGuide = (e) => {
    e.preventDefault();
    const item = { ...newGuide, id: Date.now().toString(), date: new Date().toISOString().split('T')[0] };
    setGuides([item, ...guides]);
    syncToSheet('add', 'Guides', item);
    setNewGuide({ plantName: '', method: '水耕', title: '', url: '', notes: '' });
    setShowAddForm(false);
  };

  const handleAddArticle = (e) => {
    e.preventDefault();
    const item = { ...newArticle, id: Date.now().toString(), date: new Date().toISOString().split('T')[0] };
    setArticles([item, ...articles]);
    syncToSheet('add', 'Articles', item);
    setNewArticle({ title: '', url: '', tag: '種植心得', notes: '' });
    setShowAddForm(false);
  };

  // 刪除項目
  const handleDelete = (type, id) => {
    if (!window.confirm('確定要刪除這筆紀錄嗎？')) return;
    if (type === 'plants') {
      setPlants(plants.filter(p => p.id !== id));
      syncToSheet('delete', 'Plants', { id });
    } else if (type === 'seeds') {
      setSeeds(seeds.filter(s => s.id !== id));
      syncToSheet('delete', 'Seeds', { id });
    } else if (type === 'guides') {
      setGuides(guides.filter(g => g.id !== id));
      syncToSheet('delete', 'Guides', { id });
    } else if (type === 'articles') {
      setArticles(articles.filter(a => a.id !== id));
      syncToSheet('delete', 'Articles', { id });
    }
  };

  // 篩選資料
  const filteredSeeds = seeds.filter(s =>
    (selectedSeedCategory === '全部' || s.category === selectedSeedCategory) &&
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGuides = guides.filter(g =>
    g.plantName.toLowerCase().includes(guideSearch.toLowerCase()) ||
    g.title.toLowerCase().includes(guideSearch.toLowerCase()) ||
    g.notes.toLowerCase().includes(guideSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#fcfaf5] pb-24">
      {/* 頂部 Header */}
      <header className="sticky top-0 z-20 bg-[#fcfaf5]/90 backdrop-blur-md border-b border-[#e3ece3] px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#e3ece3] p-2 rounded-2xl text-[#4a704d]">
              <Sprout size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-stone-800 tracking-wide">綠意小筆記</h1>
              <p className="text-xs text-stone-500">雲端同步與日曆提醒</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLightPanel(!showLightPanel)}
              className="flex items-center gap-1 text-xs bg-[#f8e5d6] text-amber-900 px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition font-medium"
            >
              <Bell size={14} />
              <span>日曆提醒</span>
            </button>
            <button
              onClick={fetchFromSheet}
              disabled={isSyncing}
              className="flex items-center gap-1.5 text-xs bg-white border border-[#c8dbc8] text-[#4a704d] px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition"
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
              <span>{GOOGLE_SCRIPT_URL ? '同步' : '本機模式'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 提示訊息 Toast */}
      {syncMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#4a704d] text-white text-xs px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <CheckCircle2 size={14} /> {syncMessage}
        </div>
      )}

      {/* 主要內容區 */}
      <main className="max-w-3xl mx-auto px-4 pt-5">

        {/* 植物燈與例行日曆提醒設定面板 */}
        {showLightPanel && (
          <div className="bg-white rounded-3xl p-5 mb-5 shadow-sm border border-[#f8e5d6] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-stone-800 text-sm flex items-center gap-1.5">
                <Sun size={16} className="text-amber-500" />
                植物燈與例行提醒（同步至 Google 日曆）
              </h3>
              <button onClick={() => setShowLightPanel(false)} className="text-xs text-stone-400 hover:text-stone-600">關閉</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block bg-[#f4f7f4] rounded-2xl px-3.5 py-2">
                <span className="text-[11px] text-stone-500 flex items-center gap-1 mb-1">
                  <Sun size={12} className="text-amber-500" /> 開燈時間
                </span>
                <input type="time" value={lightOnTime} onChange={e => setLightOnTime(e.target.value)} className="bg-transparent text-sm font-bold text-stone-700 w-full outline-none" />
              </label>

              <label className="block bg-[#f4f7f4] rounded-2xl px-3.5 py-2">
                <span className="text-[11px] text-stone-500 flex items-center gap-1 mb-1">
                  <Moon size={12} className="text-indigo-400" /> 關燈時間
                </span>
                <input type="time" value={lightOffTime} onChange={e => setLightOffTime(e.target.value)} className="bg-transparent text-sm font-bold text-stone-700 w-full outline-none" />
              </label>

              <label className="block bg-[#f4f7f4] rounded-2xl px-3.5 py-2">
                <span className="text-[11px] text-stone-500 block mb-1">重複天數</span>
                <input type="number" min="1" max="365" value={repeatDays} onChange={e => setRepeatDays(Number(e.target.value))} className="bg-transparent text-sm font-bold text-stone-700 w-full outline-none" />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleScheduleLight}
                disabled={isSyncing}
                className="flex-1 bg-[#5e8c61] hover:bg-[#4a704d] text-white text-xs font-medium py-2.5 px-4 rounded-2xl transition active:scale-95"
              >
                一鍵建立每日開關燈提醒
              </button>
              <button
                onClick={() => addCalendarReminder({
                  title: '🧼 清洗水耕容器 / 檢查海綿',
                  startTime: getFutureDateTime(7, 10, 0),
                  description: '檢查容器水垢、海綿與根系健康狀況，必要時更換新液。'
                })}
                disabled={isSyncing}
                className="bg-[#f8e5d6] hover:bg-[#f2d6be] text-amber-900 text-xs font-medium py-2.5 px-4 rounded-2xl transition active:scale-95"
              >
                + 7天後清洗容器提醒
              </button>
            </div>
          </div>
        )}

        {/* 操作列：標題與新增按鈕 */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-stone-700">
            {activeTab === 'plants' && '🌱 所有種植植物'}
            {activeTab === 'seeds' && '🌰 種子與品種庫'}
            {activeTab === 'guides' && '🪴 植物種植攻略'}
            {activeTab === 'articles' && '📚 收藏的文章'}
          </h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 bg-[#5e8c61] hover:bg-[#4a704d] text-white text-sm px-4 py-2 rounded-2xl shadow-sm transition active:scale-95"
          >
            <Plus size={16} />
            <span>{showAddForm ? '收起表單' : '新增紀錄'}</span>
          </button>
        </div>

        {/* 新增表單區 */}
        {showAddForm && (
          <div className="bg-white rounded-3xl p-5 mb-6 shadow-sm border border-[#e3ece3]">
            {activeTab === 'plants' && (
              <form onSubmit={handleAddPlant} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="植物名稱 (如：小麥草)" value={newPlant.name} onChange={e => setNewPlant({ ...newPlant, name: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-[#c8dbc8]" />
                  <select value={newPlant.category} onChange={e => setNewPlant({ ...newPlant, category: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none">
                    {SEED_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="date" value={newPlant.startDate} onChange={e => setNewPlant({ ...newPlant, startDate: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                  <select value={newPlant.status} onChange={e => setNewPlant({ ...newPlant, status: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none">
                    {PLANT_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <input placeholder="介質 / 方式 (如：水耕、土耕、EM菌)" value={newPlant.method} onChange={e => setNewPlant({ ...newPlant, method: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <textarea placeholder="備註 (換水頻率、生長狀況...)" value={newPlant.notes} onChange={e => setNewPlant({ ...newPlant, notes: e.target.value })} rows="2" className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <button type="submit" className="w-full bg-[#5e8c61] text-white font-medium py-2.5 rounded-2xl hover:bg-[#4a704d] transition">儲存植物紀錄</button>
              </form>
            )}

            {activeTab === 'seeds' && (
              <form onSubmit={handleAddSeed} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="種子名稱 (如：貓薄荷)" value={newSeed.name} onChange={e => setNewSeed({ ...newSeed, name: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-[#c8dbc8]" />
                  <select value={newSeed.category} onChange={e => setNewSeed({ ...newSeed, category: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none">
                    {SEED_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input placeholder="數量 (如：2包、50顆)" value={newSeed.quantity} onChange={e => setNewSeed({ ...newSeed, quantity: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                  <input type="date" value={newSeed.purchaseDate} onChange={e => setNewSeed({ ...newSeed, purchaseDate: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                </div>
                <textarea placeholder="備註 (購買來源、保存期限、播種季節...)" value={newSeed.notes} onChange={e => setNewSeed({ ...newSeed, notes: e.target.value })} rows="2" className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <button type="submit" className="w-full bg-[#5e8c61] text-white font-medium py-2.5 rounded-2xl hover:bg-[#4a704d] transition">儲存種子資訊</button>
              </form>
            )}

            {activeTab === 'guides' && (
              <form onSubmit={handleAddGuide} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="適用植物 (如：檸檬羅勒)" value={newGuide.plantName} onChange={e => setNewGuide({ ...newGuide, plantName: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none focus:ring-2 ring-[#c8dbc8]" />
                  <select value={newGuide.method} onChange={e => setNewGuide({ ...newGuide, method: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none">
                    {GROW_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <input required placeholder="攻略標題 (如：播種間距與澆水頻率)" value={newGuide.title} onChange={e => setNewGuide({ ...newGuide, title: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <input type="url" placeholder="參考網址 (選填，https://...)" value={newGuide.url} onChange={e => setNewGuide({ ...newGuide, url: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <textarea required placeholder="種植方法重點 / 步驟紀錄..." value={newGuide.notes} onChange={e => setNewGuide({ ...newGuide, notes: e.target.value })} rows="3" className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <button type="submit" className="w-full bg-[#5e8c61] text-white font-medium py-2.5 rounded-2xl hover:bg-[#4a704d] transition">儲存種植攻略</button>
              </form>
            )}

            {activeTab === 'articles' && (
              <form onSubmit={handleAddArticle} className="space-y-3">
                <input required placeholder="文章標題" value={newArticle.title} onChange={e => setNewArticle({ ...newArticle, title: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <input required type="url" placeholder="文章網址 (https://...)" value={newArticle.url} onChange={e => setNewArticle({ ...newArticle, url: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <input placeholder="分類標籤 (如：水耕技巧、病蟲害)" value={newArticle.tag} onChange={e => setNewArticle({ ...newArticle, tag: e.target.value })} className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <textarea placeholder="重點摘要 / 筆記" value={newArticle.notes} onChange={e => setNewArticle({ ...newArticle, notes: e.target.value })} rows="2" className="w-full bg-[#f4f7f4] rounded-2xl px-4 py-2.5 text-sm outline-none" />
                <button type="submit" className="w-full bg-[#5e8c61] text-white font-medium py-2.5 rounded-2xl hover:bg-[#4a704d] transition">收藏這篇文章</button>
              </form>
            )}
          </div>
        )}

        {/* --- 分頁 1：所有種植植物（含一鍵日曆提醒） --- */}
        {activeTab === 'plants' && (
          <div className="space-y-3.5">
            {plants.map(plant => (
              <div key={plant.id} className="bg-white rounded-3xl p-4 shadow-sm border border-[#e3ece3] flex flex-col gap-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-stone-800 text-base">{plant.name}</h3>
                      <span className="text-[11px] bg-[#e3ece3] text-[#4a704d] px-2.5 py-0.5 rounded-full font-medium">
                        {plant.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-stone-500">
                      <span className="flex items-center gap-1"><Calendar size={13} /> {plant.startDate} ({getDaysPlanted(plant.startDate)})</span>
                      {plant.method && <span className="flex items-center gap-1"><Droplets size={13} /> {plant.method}</span>}
                    </div>
                  </div>
                  <button onClick={() => handleDelete('plants', plant.id)} className="text-stone-300 hover:text-rose-400 p-1 transition">
                    <Trash2 size={16} />
                  </button>
                </div>

                {plant.notes && (
                  <p className="text-xs text-stone-600 bg-[#f4f7f4] rounded-2xl px-3 py-2">
                    {plant.notes}
                  </p>
                )}

                {/* 快速加入 Google 日曆提醒按鈕列 */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => addCalendarReminder({
                      title: `💧 ${plant.name} 換水`,
                      startTime: getFutureDateTime(1, 9, 0),
                      description: `植物：${plant.name}（${plant.method || '一般栽培'}）\n備註：${plant.notes || '無'}`
                    })}
                    className="flex items-center gap-1 text-[11px] bg-[#e3ece3] hover:bg-[#d1e2d1] text-[#4a704d] px-2.5 py-1.5 rounded-full font-medium transition active:scale-95"
                  >
                    <Droplets size={12} /> 明天換水
                  </button>
                  <button
                    onClick={() => addCalendarReminder({
                      title: `🔍 ${plant.name} 發芽檢查`,
                      startTime: getFutureDateTime(2, 9, 0),
                      description: `檢查「${plant.name}」是否出芽與保濕狀態。`
                    })}
                    className="flex items-center gap-1 text-[11px] bg-[#f8e5d6] hover:bg-[#f2d6be] text-amber-900 px-2.5 py-1.5 rounded-full font-medium transition active:scale-95"
                  >
                    <Sprout size={12} /> 2天後查發芽
                  </button>
                  <button
                    onClick={() => addCalendarReminder({
                      title: `🧪 ${plant.name} 補營養液 / 施肥`,
                      startTime: getFutureDateTime(3, 19, 0),
                      description: `幫「${plant.name}」補充營養液或肥料並確認水位。`
                    })}
                    className="flex items-center gap-1 text-[11px] bg-stone-100 hover:bg-stone-200 text-stone-700 px-2.5 py-1.5 rounded-full font-medium transition active:scale-95"
                  >
                    <FlaskConical size={12} /> 3天後補液
                  </button>
                  <button
                    onClick={() => addCalendarReminder({
                      title: `✂️ ${plant.name} 採收檢查`,
                      startTime: getFutureDateTime(7, 10, 0),
                      description: `確認「${plant.name}」是否達到可採收階段。`
                    })}
                    className="flex items-center gap-1 text-[11px] bg-stone-100 hover:bg-stone-200 text-stone-700 px-2.5 py-1.5 rounded-full font-medium transition active:scale-95"
                  >
                    <Scissors size={12} /> 7天後採收
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- 分頁 2：種子種類篩選 --- */}
        {activeTab === 'seeds' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-3 shadow-sm border border-[#e3ece3] flex flex-col sm:flex-row gap-2.5">
              <div className="flex items-center gap-2 bg-[#f4f7f4] rounded-2xl px-3 py-2 sm:w-44">
                <span className="text-xs text-stone-500 whitespace-nowrap">分類：</span>
                <select
                  value={selectedSeedCategory}
                  onChange={e => setSelectedSeedCategory(e.target.value)}
                  className="bg-transparent text-sm font-bold text-[#4a704d] w-full outline-none"
                >
                  <option value="全部">全部種類</option>
                  {SEED_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex-1 flex items-center gap-2 bg-[#f4f7f4] rounded-2xl px-3 py-2">
                <Search size={16} className="text-stone-400" />
                <input
                  placeholder="搜尋種子名稱..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-transparent text-sm w-full outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-2 text-xs text-stone-500">
              <span>顯示分類：<b>{selectedSeedCategory}</b></span>
              <span>共 <b>{filteredSeeds.length}</b> 項種子</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredSeeds.map(seed => (
                <div key={seed.id} className="bg-white rounded-3xl p-4 shadow-sm border border-[#e3ece3] flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[11px] bg-[#f8e5d6] text-amber-800 px-2.5 py-0.5 rounded-full font-medium">
                        {seed.category}
                      </span>
                      <h3 className="font-bold text-stone-800 mt-1.5">{seed.name}</h3>
                    </div>
                    <button onClick={() => handleDelete('seeds', seed.id)} className="text-stone-300 hover:text-rose-400 p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-3 text-xs text-stone-500 space-y-1">
                    <p>數量：{seed.quantity || '未記錄'} ｜ 取得：{seed.purchaseDate}</p>
                    {seed.notes && <p className="text-stone-600 bg-[#f4f7f4] rounded-xl px-2.5 py-1.5 mt-1">{seed.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 分頁 3：植物種植攻略 --- */}
        {activeTab === 'guides' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-3 shadow-sm border border-[#e3ece3] flex items-center gap-2">
              <Search size={16} className="text-stone-400 ml-1" />
              <input
                placeholder="搜尋植物名稱或方法關鍵字..."
                value={guideSearch}
                onChange={e => setGuideSearch(e.target.value)}
                className="bg-transparent text-sm w-full outline-none"
              />
            </div>

            <div className="space-y-3.5">
              {filteredGuides.map(guide => (
                <div key={guide.id} className="bg-white rounded-3xl p-4 shadow-sm border border-[#e3ece3]">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-[11px] bg-[#f8e5d6] text-amber-800 px-2.5 py-0.5 rounded-full font-bold">
                          {guide.plantName}
                        </span>
                        <span className="text-[11px] bg-[#e3ece3] text-[#4a704d] px-2.5 py-0.5 rounded-full font-medium">
                          {guide.method}
                        </span>
                        <span className="text-[11px] text-stone-400">{guide.date}</span>
                      </div>
                      <h3 className="font-bold text-stone-800 text-base leading-snug">{guide.title}</h3>
                    </div>
                    <button onClick={() => handleDelete('guides', guide.id)} className="text-stone-300 hover:text-rose-400 p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {guide.notes && (
                    <p className="text-xs text-stone-600 bg-[#f4f7f4] rounded-2xl px-3 py-2.5 mt-2 whitespace-pre-line leading-relaxed">
                      {guide.notes}
                    </p>
                  )}
                  {guide.url && (
                    <a
                      href={guide.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5e8c61] hover:text-[#4a704d] mt-3"
                    >
                      <span>查看參考資料</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 分頁 4：收藏的文章 --- */}
        {activeTab === 'articles' && (
          <div className="space-y-3.5">
            {articles.map(article => (
              <div key={article.id} className="bg-white rounded-3xl p-4 shadow-sm border border-[#e3ece3]">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] bg-[#e3ece3] text-[#4a704d] px-2.5 py-0.5 rounded-full font-medium">
                        {article.tag}
                      </span>
                      <span className="text-[11px] text-stone-400">{article.date}</span>
                    </div>
                    <h3 className="font-bold text-stone-800 text-base leading-snug">{article.title}</h3>
                  </div>
                  <button onClick={() => handleDelete('articles', article.id)} className="text-stone-300 hover:text-rose-400 p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
                {article.notes && (
                  <p className="text-xs text-stone-600 bg-[#f4f7f4] rounded-2xl px-3 py-2 mt-2">
                    {article.notes}
                  </p>
                )}
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5e8c61] hover:text-[#4a704d] mt-3"
                >
                  <span>開啟原文連結</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 底部導覽列 (4個分頁，手機單手好按) */}
      <nav className="fixed bottom-4 left-3 right-3 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-md border border-[#e3ece3] rounded-3xl shadow-lg p-1.5 flex justify-around">
        <button
          onClick={() => { setActiveTab('plants'); setShowAddForm(false); }}
          className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition ${activeTab === 'plants' ? 'bg-[#e3ece3] text-[#4a704d]' : 'text-stone-400'}`}
        >
          <Sprout size={19} />
          <span>植物紀錄</span>
        </button>
        <button
          onClick={() => { setActiveTab('seeds'); setShowAddForm(false); }}
          className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition ${activeTab === 'seeds' ? 'bg-[#e3ece3] text-[#4a704d]' : 'text-stone-400'}`}
        >
          <Leaf size={19} />
          <span>種子分類</span>
        </button>
        <button
          onClick={() => { setActiveTab('guides'); setShowAddForm(false); }}
          className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition ${activeTab === 'guides' ? 'bg-[#e3ece3] text-[#4a704d]' : 'text-stone-400'}`}
        >
          <BookMarked size={19} />
          <span>栽培攻略</span>
        </button>
        <button
          onClick={() => { setActiveTab('articles'); setShowAddForm(false); }}
          className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition ${activeTab === 'articles' ? 'bg-[#e3ece3] text-[#4a704d]' : 'text-stone-400'}`}
        >
          <BookOpen size={19} />
          <span>收藏文章</span>
        </button>
      </nav>
    </div>
  );
}