import { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, Zap, Sun, Moon } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import AppIcon from './AppIcon';

interface HeaderProps {
  onSelectPart: (part: string | null) => void;
  onSelectSubPart: (subPart: string | null) => void;
}

const SEARCH_DATA = [
  { id: 'rotor', name: '叶轮', type: 'part', parent: null },
  { id: 'nacelle', name: '机舱', type: 'part', parent: null },
  { id: 'tower', name: '塔筒', type: 'part', parent: null },
  { id: 'rotor-导流罩', name: '导流罩', type: 'subpart', parent: 'rotor', parentName: '叶轮' },
  { id: 'rotor-叶片', name: '叶片', type: 'subpart', parent: 'rotor', parentName: '叶轮' },
  { id: 'rotor-气动刹车', name: '气动刹车', type: 'subpart', parent: 'rotor', parentName: '叶轮' },
  { id: 'rotor-轮毂', name: '轮毂', type: 'subpart', parent: 'rotor', parentName: '叶轮' },
  { id: 'rotor-变桨系统', name: '变桨系统', type: 'subpart', parent: 'rotor', parentName: '叶轮' },
  { id: 'nacelle-主轴', name: '主轴', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-主轴承', name: '主轴承', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-齿轮箱', name: '齿轮箱', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-机械刹车', name: '机械刹车', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-发电机', name: '发电机', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-变流器', name: '变流器', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-偏航系统', name: '偏航系统', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-底架', name: '底架', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-机舱罩', name: '机舱罩', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-液压装置', name: '液压装置', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-控制柜', name: '控制柜', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'nacelle-起重机', name: '起重机', type: 'subpart', parent: 'nacelle', parentName: '机舱' },
  { id: 'tower-变流器', name: '变流器', type: 'subpart', parent: 'tower', parentName: '塔筒' },
  { id: 'tower-控制柜', name: '控制柜', type: 'subpart', parent: 'tower', parentName: '塔筒' },
  { id: 'tower-升降机', name: '升降机', type: 'subpart', parent: 'tower', parentName: '塔筒' },
];

export default function Header({ onSelectPart, onSelectSubPart }: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredData = SEARCH_DATA.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item: typeof SEARCH_DATA[0]) => {
    if (item.type === 'part') {
      onSelectPart(item.id);
      onSelectSubPart(null);
    } else {
      onSelectPart(item.parent);
      onSelectSubPart(item.name);
    }
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <header className={`h-16 border-b flex items-center justify-between px-6 relative z-20 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-colors duration-300 ${isDark ? 'border-cyan-900/50 bg-[#0B101E] text-slate-300' : 'border-slate-200 bg-white text-slate-800'}`}>
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-400/30">
          <AppIcon />
          <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-xl pointer-events-none" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-widest drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">
            数字孪生
          </h1>
          <p className="text-[9px] text-cyan-500/80 font-mono tracking-widest uppercase leading-none mt-0.5">
            Digital Twin Platform
          </p>
        </div>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-md mx-8" ref={dropdownRef}>
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500/50 group-focus-within:text-cyan-400 transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="搜索设备或组件..." 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className={`w-full border rounded-full pl-10 pr-4 py-1.5 text-sm focus:outline-none transition-all shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] ${isDark ? 'bg-[#050810]/80 border-cyan-900/50 focus:border-cyan-500/50 focus:bg-cyan-950/20 text-cyan-50 placeholder:text-slate-600' : 'bg-slate-100 border-slate-300 focus:border-blue-500/50 focus:bg-blue-50/50 text-slate-900 placeholder:text-slate-400'}`}
          />
          
          {/* Search Dropdown */}
          {showDropdown && searchQuery && (
            <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-2xl overflow-hidden z-50 ${isDark ? 'bg-[#0B101E] border-cyan-900/50 shadow-cyan-900/20' : 'bg-white border-slate-200 shadow-slate-200/50'}`}>
              {filteredData.length > 0 ? (
                <ul className="max-h-60 overflow-y-auto py-2">
                  {filteredData.map((item) => (
                    <li 
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className={`px-4 py-2 cursor-pointer flex items-center justify-between transition-colors ${isDark ? 'hover:bg-cyan-500/20 text-slate-300' : 'hover:bg-blue-50 text-slate-700'}`}
                    >
                      <span className="font-medium text-sm">{item.name}</span>
                      {item.type === 'subpart' && (
                        <span className={`text-xs px-2 py-0.5 rounded-md ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                          属于: {item.parentName}
                        </span>
                      )}
                      {item.type === 'part' && (
                        <span className={`text-xs px-2 py-0.5 rounded-md ${isDark ? 'bg-cyan-900/50 text-cyan-400' : 'bg-blue-100 text-blue-600'}`}>
                          主组件
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className={`px-4 py-6 text-center text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  未找到匹配的组件
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-5">
        <button 
          onClick={toggleTheme}
          className={`relative p-2 rounded-full transition-colors ${isDark ? 'hover:bg-cyan-500/10 hover:text-cyan-400' : 'hover:bg-blue-500/10 hover:text-blue-600'}`}
          title={isDark ? "切换到浅色模式" : "切换到深色模式"}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className={`relative p-2 rounded-full transition-colors ${isDark ? 'hover:bg-cyan-500/10 hover:text-cyan-400' : 'hover:bg-blue-500/10 hover:text-blue-600'}`}>
          <Bell size={18} />
          <span className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2 shadow-[0_0_8px_rgba(34,211,238,0.8)] ${isDark ? 'bg-cyan-400 border-[#0B101E]' : 'bg-blue-500 border-white shadow-[0_0_8px_rgba(59,130,246,0.5)]'}`} />
        </button>
        
        <button className={`flex items-center gap-2 py-1 px-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white border ${isDark ? 'bg-gradient-to-tr from-cyan-600 to-blue-600 shadow-[0_0_10px_rgba(8,145,178,0.5)] border-cyan-400/30' : 'bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-md border-blue-400/30'}`}>
            <User size={16} />
          </div>
          <span className="text-sm font-medium text-slate-200 hidden sm:block">管理员</span>
        </button>
      </div>
    </header>
  );
}
