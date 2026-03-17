import { useState } from 'react';
import { ChevronDown, ChevronRight, Wind, Cpu, Box, Server, Activity, Layers } from 'lucide-react';
import { cn } from '../utils';
import { useTheme } from '../ThemeContext';

interface SidebarProps {
  selectedPart: string | null;
  onSelectPart: (part: string | null) => void;
  selectedSubPart: string | null;
  onSelectSubPart: (subPart: string | null) => void;
}

const treeData = [
  {
    id: 'rotor',
    label: '叶轮',
    icon: <Wind size={16} />,
    children: ['导流罩', '叶片', '气动刹车', '轮毂', '变桨系统']
  },
  {
    id: 'nacelle',
    label: '机舱',
    icon: <Cpu size={16} />,
    children: ['主轴', '主轴承', '齿轮箱', '机械刹车', '发电机', '变流器', '偏航系统', '底架', '机舱罩', '液压装置', '控制柜', '起重机']
  },
  {
    id: 'tower',
    label: '塔筒',
    icon: <Box size={16} />,
    children: ['变流器', '控制柜', '升降机']
  }
];

export default function Sidebar({ selectedPart, onSelectPart, selectedSubPart, onSelectSubPart }: SidebarProps) {
  const { isDark } = useTheme();
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    root: true,
    rotor: false,
    nacelle: false,
    tower: false
  });

  const toggleNode = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const handleSelectRoot = () => {
    onSelectPart(null);
    onSelectSubPart(null);
  };

  const handleSelectPartNode = (partId: string) => {
    onSelectPart(partId);
    onSelectSubPart(null);
    setExpandedNodes(prev => ({ ...prev, [partId]: true }));
  };

  const handleSelectSubPartNode = (partId: string, subPart: string) => {
    onSelectPart(partId);
    onSelectSubPart(subPart);
  };

  return (
    <aside className={`w-64 border-r flex flex-col h-full transition-colors duration-300 ${isDark ? 'bg-[#0B101E] border-cyan-900/50 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
      <div className={`p-4 flex items-center gap-2 border-b ${isDark ? 'border-cyan-900/50 bg-[#0B101E]/50' : 'border-slate-200 bg-slate-50'}`}>
        <Layers size={18} className={isDark ? "text-cyan-500" : "text-blue-600"} />
        <h2 className={`text-sm font-semibold tracking-wider ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>设备结构树</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 px-2 select-none">
        {/* Root Node */}
        <div className="space-y-1">
          <div 
            className={cn(
              "flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors",
              selectedPart === null 
                ? (isDark ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[inset_0_0_10px_rgba(6,182,212,0.2)]" : "bg-blue-100 text-blue-700 border border-blue-300 shadow-sm") 
                : (isDark ? "hover:bg-white/5 text-slate-200" : "hover:bg-slate-100 text-slate-700")
            )}
            onClick={handleSelectRoot}
          >
            <div onClick={(e) => toggleNode('root', e)} className={`p-0.5 rounded ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}>
              {expandedNodes['root'] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </div>
            <Server size={18} className={cn("transition-colors", selectedPart === null ? (isDark ? "text-cyan-400" : "text-blue-600") : (isDark ? "text-slate-400" : "text-slate-500"))} />
            <span className="text-sm font-medium">长兴风电机组</span>
          </div>

          {/* Level 1: Parts */}
          {expandedNodes['root'] && (
            <div className={`ml-6 space-y-1 border-l pl-2 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              {treeData.map(part => (
                <div key={part.id} className="space-y-1">
                  <div 
                    className={cn(
                      "flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors",
                      selectedPart === part.id && selectedSubPart === null 
                        ? (isDark ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "bg-blue-50 text-blue-700 border border-blue-200") 
                        : (isDark ? "hover:bg-white/5 text-slate-300" : "hover:bg-slate-50 text-slate-600")
                    )}
                    onClick={() => handleSelectPartNode(part.id)}
                  >
                    <div onClick={(e) => toggleNode(part.id, e)} className={`p-0.5 rounded ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}>
                      {expandedNodes[part.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </div>
                    <span className={cn(isDark ? "text-slate-400" : "text-slate-500", selectedPart === part.id && selectedSubPart === null && (isDark ? "text-cyan-400" : "text-blue-600"))}>
                      {part.icon}
                    </span>
                    <span className="text-sm">{part.label}</span>
                  </div>

                  {/* Level 2: SubParts */}
                  {expandedNodes[part.id] && (
                    <div className={`ml-6 space-y-1 border-l pl-2 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                      {part.children.map(sub => (
                        <div 
                          key={sub}
                          className={cn(
                            "flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors text-xs",
                            selectedPart === part.id && selectedSubPart === sub 
                              ? (isDark ? "bg-cyan-500/20 text-cyan-400 font-medium border border-cyan-500/20" : "bg-blue-50 text-blue-700 font-medium border border-blue-200") 
                              : (isDark ? "hover:bg-white/5 text-slate-400" : "hover:bg-slate-50 text-slate-600")
                          )}
                          onClick={() => handleSelectSubPartNode(part.id, sub)}
                        >
                          <div className={cn("w-1.5 h-1.5 rounded-full ml-1", selectedPart === part.id && selectedSubPart === sub ? (isDark ? "bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)]" : "bg-blue-500 shadow-sm") : (isDark ? "bg-slate-600" : "bg-slate-300"))} />
                          <span>{sub}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`p-6 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
        <div className={`rounded-xl p-4 ${isDark ? 'bg-white/5' : 'bg-slate-50 border border-slate-200'}`}>
          <div className={`text-xs mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>系统状态</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className={`text-sm font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>在线运行中</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
