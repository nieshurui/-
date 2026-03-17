import { useState, useEffect } from 'react';
import WindTurbine3D from './WindTurbine3D';
import { Box, Sun, Cloud, CloudRain, CloudLightning, CloudFog, CloudSnow, CloudDrizzle, MapPin, Maximize } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../ThemeContext';

const turbineInfo = [
  { label: '风机名称', value: '长兴风电机组', tooltip: '风力发电机组的唯一名称或标识' },
  { label: '运行状态', value: '在运', tooltip: '当前风机的运行状况，如在运、停机、维护等' },
  { label: '投运日期', value: '2026-02-10', tooltip: '风机正式并网发电投入使用的日期' },
  { label: '电压等级', value: '220kV', tooltip: '风机接入电网的额定电压等级' },
  { label: '设备型号', value: 'SWT-4.0-146', tooltip: '风机的具体型号，通常包含功率和叶轮直径信息' },
  { label: '生产厂家', value: '上海电气集团股份有限公司', tooltip: '制造该风力发电机组的企业' },
  { label: '出厂日期', value: '2023-01-01', tooltip: '风机制造完成并出厂的日期' },
  { label: '额定功率', value: '4001kW', tooltip: '风机在额定风速下设计输出的最大连续电功率' },
  { label: '功率调节方式', value: '全功率', tooltip: '风机调节输出功率的技术方式，如全功率变流' },
  { label: '风轮直径', value: '148m', tooltip: '风机叶片旋转时扫过的圆形区域的直径' },
  { label: '轮毂高度', value: '100m', tooltip: '从地面到风机叶轮中心（轮毂）的垂直距离' },
  { label: '安全等级', value: 'S', tooltip: '风机设计的安全等级标准，S类通常指特殊设计' },
  { label: '切入风速', value: '3m/s', tooltip: '风机开始并网发电的最低风速' },
  { label: '额定风速', value: '10m/s', tooltip: '风机达到额定功率输出时的设计风速' },
  { label: '切出风速（10 分钟平均值）', value: '25m/s', tooltip: '为保护风机安全，当风速超过此值时风机将停机' },
  { label: '再切入风速', value: '20m/s', tooltip: '风机因高风速停机后，风速降至此值时重新启动发电' },
  { label: '极端（生存）风速（3 秒最大值）', value: '63m/s', tooltip: '风机结构设计所能承受的极限最大风速' },
  { label: '设备可利用率（单机）', value: '90%', tooltip: '单台风机在统计周期内能够正常发电的时间比例' },
  { label: '设备可利用率（全场平均）', value: '96%', tooltip: '整个风电场所有风机平均的正常发电时间比例' },
  { label: '机组运行温度范围', value: '-20-40℃', tooltip: '风机能够正常运行的环境温度区间' },
  { label: '机组生存温度范围', value: '-30-50℃', tooltip: '风机在停机状态下能够安全度过的极限环境温度区间' },
  { label: '设计使用寿命', value: '25年', tooltip: '风机在正常维护下预期可以安全运行的年限' },
];

function InfoList({ infoList, isDark }: { infoList: any[], isDark: boolean }) {
  if (!infoList || infoList.length === 0) return null;
  return (
    <div className="flex flex-col space-y-3 mt-4">
      {infoList.map((info, idx) => (
        <div key={idx} className="flex justify-between items-start group relative">
          <span className={`text-sm cursor-help border-b border-dashed pb-0.5 whitespace-nowrap mr-4 ${isDark ? 'text-slate-400 border-slate-600' : 'text-slate-500 border-slate-300'}`}>{info.label}</span>
          <span className={`text-sm font-medium text-right break-words ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{info.value}</span>
          
          {/* Tooltip */}
          <div className={`absolute left-0 bottom-full mb-2 hidden group-hover:block w-60 p-2.5 text-xs rounded-lg shadow-xl z-50 border pointer-events-none ${isDark ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-white text-slate-700 border-slate-200'}`}>
            {info.tooltip}
            <div className={`absolute left-4 top-full w-2 h-2 border-b border-r transform rotate-45 -mt-1 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface DashboardProps {
  selectedPart: string | null;
  onSelectPart: (part: string | null) => void;
  selectedSubPart: string | null;
  onSelectSubPart: (subPart: string | null) => void;
}

export default function Dashboard({ selectedPart, onSelectPart, selectedSubPart, onSelectSubPart }: DashboardProps) {
  const [isSimulated, setIsSimulated] = useState(false);
  const [simulatedWindSpeed, setSimulatedWindSpeed] = useState(10);
  const [realWeather, setRealWeather] = useState<{ temp: number, windSpeed: number, code: number } | null>(null);
  
  // New 3D Interaction States
  const [isExploded, setIsExploded] = useState(false);

  useEffect(() => {
    if (selectedPart !== 'nacelle') {
      setIsExploded(false);
    }
  }, [selectedPart]);

  const { isDark } = useTheme();

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Shanwei coordinates: 22.7886, 115.3644
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=22.7886&longitude=115.3644&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms');
        const data = await res.json();
        if (data && data.current) {
          setRealWeather({
            temp: data.current.temperature_2m,
            windSpeed: data.current.wind_speed_10m,
            code: data.current.weather_code
          });
        }
      } catch (error) {
        console.error("Failed to fetch weather", error);
      }
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 600000); // Update every 10 mins
    return () => clearInterval(interval);
  }, []);

  const effectiveWindSpeed = isSimulated ? simulatedWindSpeed : (realWeather?.windSpeed ?? 10);

  const handleSelectPart = (part: string | null) => {
    onSelectPart(part);
    onSelectSubPart(null);
  };

  return (
    <div className={`flex h-full gap-6 p-6 transition-colors duration-300 ${isDark ? 'bg-[#050810] text-slate-300' : 'bg-slate-50 text-slate-800'}`}>
      {/* 3D Viewer Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 rounded-2xl border border-cyan-900/50 bg-[#0B101E] overflow-hidden relative shadow-2xl shadow-cyan-900/20"
      >
        <WindTurbine3D 
          selectedPart={selectedPart} 
          onSelectPart={handleSelectPart} 
          selectedSubPart={selectedSubPart}
          onSelectSubPart={onSelectSubPart}
          windSpeed={effectiveWindSpeed}
          isExploded={isExploded}
        />

        {/* Weather Overlay */}
        <div className="absolute top-4 left-4 z-10 bg-[#050810]/80 backdrop-blur-md border border-cyan-900/50 rounded-xl p-4 shadow-lg flex flex-col gap-3 transition-all hover:bg-[#050810]/90">
          <div className="flex items-center gap-2 text-cyan-400">
            <MapPin size={16} />
            <span className="font-bold text-sm tracking-wider">广东省 汕尾市</span>
            {!isSimulated && <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] border border-emerald-500/30">实时</span>}
          </div>
          {realWeather ? (
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-3">
                {getWeatherInfo(realWeather.code).icon}
                <div className="flex flex-col">
                  <span className="text-white font-bold text-xl leading-none mb-1">{realWeather.temp.toFixed(1)}°C</span>
                  <span className="text-slate-400 text-xs">{getWeatherInfo(realWeather.code).desc}</span>
                </div>
              </div>
              <div className="w-px h-10 bg-cyan-900/50"></div>
              <div className="flex flex-col">
                <span className="text-white font-bold text-xl leading-none mb-1">{realWeather.windSpeed.toFixed(1)} <span className="text-xs text-slate-400 font-normal">m/s</span></span>
                <span className="text-slate-400 text-xs">自然风速</span>
              </div>
            </div>
          ) : (
            <div className="text-slate-400 text-sm py-2 flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
              获取实时气象中...
            </div>
          )}
        </div>

        {/* Contextual 3D Interaction Controls */}
        <AnimatePresence>
          {selectedPart === 'nacelle' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="absolute top-4 right-4 z-10 flex flex-col gap-3"
            >
              <button
                onClick={() => setIsExploded(!isExploded)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl backdrop-blur-md border transition-all shadow-lg ${
                  isExploded 
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-amber-500/20' 
                    : 'bg-[#050810]/80 text-slate-300 border-cyan-900/50 hover:bg-[#050810]/95 hover:border-cyan-700/50'
                }`}
                title="机舱爆炸图"
              >
                <Maximize size={18} />
                <span className="text-sm font-medium">{isExploded ? '还原机舱' : '拆解机舱'}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wind Speed Control Overlay */}
        <div className="absolute bottom-4 left-4 right-4 z-10 bg-[#050810]/80 backdrop-blur-md border border-cyan-900/50 rounded-lg p-3 flex items-center gap-4 shadow-lg transition-all hover:bg-[#050810]/95">
          
          {/* Mode Toggle */}
          <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-lg border border-slate-700/50">
            <button 
              onClick={() => setIsSimulated(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${!isSimulated ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-sm' : 'text-slate-400 border border-transparent hover:text-slate-300'}`}
            >
              真实环境
            </button>
            <button 
              onClick={() => setIsSimulated(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${isSimulated ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-sm' : 'text-slate-400 border border-transparent hover:text-slate-300'}`}
            >
              手动模拟
            </button>
          </div>

          <div className="w-px h-8 bg-cyan-900/50"></div>

          <div className="flex flex-col min-w-[50px] items-center justify-center pr-2">
            <span className="text-cyan-400 font-medium text-[9px] mb-0.5">{isSimulated ? '模拟风速' : '当前风速'}</span>
            <span className="text-white font-bold text-sm">{effectiveWindSpeed.toFixed(1)}<span className="text-[9px] text-slate-400 font-normal ml-0.5">m/s</span></span>
          </div>
          
          <div className="relative flex-1 pt-4 pb-0.5 pr-2">
            {/* Bubble */}
            <div 
              className={`absolute top-0 -translate-x-1/2 whitespace-nowrap border px-1.5 py-0.5 rounded text-[9px] shadow-md z-20 pointer-events-none transition-all duration-75 ${isSimulated ? 'bg-slate-800/90 border-slate-700' : 'bg-cyan-950/80 border-cyan-800/50'}`}
              style={{ left: `calc(${(effectiveWindSpeed / 30) * 100}% + ${8 - ((effectiveWindSpeed / 30) * 100) * 0.16}px)` }}
            >
              <span className={`font-medium ${
                effectiveWindSpeed < 3 ? 'text-slate-400' :
                effectiveWindSpeed < 10 ? 'text-emerald-400' :
                effectiveWindSpeed <= 25 ? 'text-cyan-400' :
                'text-red-400'
              }`}>
                {effectiveWindSpeed < 3 ? '停机待命' :
                 effectiveWindSpeed < 10 ? '转速爬坡' :
                 effectiveWindSpeed <= 25 ? '额定满发' :
                 '切出停机'}
              </span>
              <div className={`absolute top-full left-1/2 -translate-x-1/2 border-[3px] border-transparent ${isSimulated ? 'border-t-slate-700' : 'border-t-cyan-800/50'}`}></div>
              <div className={`absolute top-full left-1/2 -translate-x-1/2 border-[2px] border-transparent -mt-[1px] ${isSimulated ? 'border-t-slate-800/90' : 'border-t-cyan-950/80'}`}></div>
            </div>

            <input 
              type="range" 
              min="0" 
              max="30" 
              step="0.1" 
              value={isSimulated ? simulatedWindSpeed : effectiveWindSpeed} 
              onChange={(e) => {
                setIsSimulated(true);
                setSimulatedWindSpeed(parseFloat(e.target.value));
              }}
              className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer transition-all ${isSimulated ? 'bg-slate-700 accent-cyan-500' : 'bg-slate-800 accent-slate-600'}`}
            />
            <div className="flex justify-between text-[9px] text-slate-500 px-1 mt-1.5">
              <span>0</span>
              <span>切入:3</span>
              <span>额定:10</span>
              <span>切出:25</span>
              <span>30</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Info Panel Section */}
      <div className="w-80 flex flex-col gap-6">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={`border rounded-2xl p-6 flex-1 shadow-xl overflow-y-auto ${isDark ? 'bg-[#0B101E] border-cyan-900/50 shadow-cyan-900/10' : 'bg-white border-slate-200 shadow-slate-200/50'}`}
        >
          <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>详情</h3>
          
          <AnimatePresence mode="wait">
            {selectedPart ? (
              <motion.div 
                key={selectedPart}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <h4 className={`text-xl font-bold capitalize mb-2 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>{getPartName(selectedPart)}</h4>
                <p className={`text-sm mb-6 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {getPartDescription(selectedPart)}
                </p>
                <InfoList infoList={getPartInfo(selectedPart)} isDark={isDark} />
                
                <div className="space-y-3 mt-6">
                  <h5 className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>子组件</h5>
                  {getSubComponents(selectedPart).map((sub, idx) => {
                    const isSelected = selectedSubPart === sub;
                    return (
                      <div key={idx} className="flex flex-col gap-2">
                        <div 
                          className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${isSelected ? (isDark ? 'bg-cyan-500/20 border-cyan-500/50 shadow-[inset_0_0_10px_rgba(6,182,212,0.1)]' : 'bg-blue-50 border-blue-300 shadow-sm') : (isDark ? 'bg-white/5 border-white/5 hover:border-cyan-500/30' : 'bg-slate-50 border-slate-200 hover:border-blue-300')}`}
                          onClick={() => onSelectSubPart(isSelected ? null : sub)}
                        >
                          <span className={`text-sm font-medium ${isSelected ? (isDark ? 'text-cyan-400' : 'text-blue-700') : (isDark ? 'text-slate-200' : 'text-slate-700')}`}>{sub}</span>
                        </div>
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className={`text-xs px-3 pb-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                {getSubPartDescription(sub)}
                                <InfoList infoList={getSubPartInfo(sub)} isDark={isDark} />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col space-y-3"
              >
                {turbineInfo.map((info, idx) => (
                  <div key={idx} className="flex justify-between items-start group relative">
                    <span className={`text-sm cursor-help border-b border-dashed pb-0.5 whitespace-nowrap mr-4 ${isDark ? 'text-slate-400 border-slate-600' : 'text-slate-500 border-slate-300'}`}>{info.label}</span>
                    <span className={`text-sm font-medium text-right break-words ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{info.value}</span>
                    
                    {/* Tooltip */}
                    <div className={`absolute left-0 bottom-full mb-2 hidden group-hover:block w-60 p-2.5 text-xs rounded-lg shadow-xl z-50 border pointer-events-none ${isDark ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-white text-slate-700 border-slate-200'}`}>
                      {info.tooltip}
                      <div className={`absolute left-4 top-full w-2 h-2 border-b border-r transform rotate-45 -mt-1 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}></div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

function getPartName(part: string) {
  switch (part) {
    case 'rotor': return '叶轮';
    case 'nacelle': return '机舱';
    case 'tower': return '塔筒';
    default: return part;
  }
}

function getPartDescription(part: string) {
  switch (part) {
    case 'rotor': return '叶轮系统将风能转化为旋转的机械能。它包含导流罩、叶片、气动刹车、轮毂和变桨系统。';
    case 'nacelle': return '机舱容纳了关键的发电组件，包括主轴、齿轮箱、发电机和控制系统等。它位于塔筒顶部，并可旋转以迎风。';
    case 'tower': return '塔筒支撑机舱和叶轮，将其提升以捕获更高的风速。内部包含变流器、控制柜和升降机。';
    default: return '选择一个组件以查看详情。';
  }
}

function getPartInfo(part: string) {
  switch (part) {
    case 'rotor': 
      return [
        { label: '设备型号', value: 'D53K-5000', tooltip: '风机叶轮的具体型号标识' },
        { label: '生产厂家', value: '青岛衡均锻压机械有限公司', tooltip: '制造该叶轮组件的企业' }
      ];
    case 'nacelle':
      return [
        { label: '设备型号', value: 'MySE14.0-260', tooltip: '机舱的具体型号标识' },
        { label: '生产厂家', value: '明阳智慧能源集团股份公司', tooltip: '制造该机舱的企业' }
      ];
    case 'tower':
      return [
        { label: '设备型号', value: 'HL-MySE14-H135', tooltip: '塔筒的具体型号标识' },
        { label: '生产厂家', value: '江苏海力风电设备科技股份有限公司', tooltip: '制造该塔筒的企业' },
        { label: '塔筒类型', value: '钢制锥形', tooltip: '塔筒的结构和材质类型' },
        { label: '轮毂高度', value: '100m', tooltip: '塔筒支撑的轮毂中心距离地面的高度' },
        { label: '表面防腐处理要求', value: '外部C5、内部C4', tooltip: '塔筒内外表面的防腐蚀等级要求' }
      ];
    default: return [];
  }
}

function getSubComponents(part: string) {
  switch (part) {
    case 'rotor': return ['导流罩', '叶片', '气动刹车', '轮毂', '变桨系统'];
    case 'nacelle': return ['主轴', '主轴承', '齿轮箱', '机械刹车', '发电机', '变流器', '偏航系统', '底架', '机舱罩', '液压装置', '控制柜', '起重机'];
    case 'tower': return ['变流器', '控制柜', '升降机'];
    default: return [];
  }
}

function getSubPartDescription(subPart: string) {
  switch (subPart) {
    case '导流罩': return '保护轮毂内部组件免受恶劣天气影响，并改善叶轮的空气动力学性能。';
    case '叶片': return '捕捉风能并将其转化为转子轴的旋转机械能。采用先进的空气动力学设计。';
    case '气动刹车': return '在紧急情况或风速过高时，通过改变叶片气动特性来减速或停止叶轮旋转。';
    case '轮毂': return '连接叶片和主轴的中心部件，承受来自叶片的各种载荷并传递给主轴。';
    case '变桨系统': return '根据风速实时调整叶片的迎风角度，以优化发电效率并保护风机免受超速损坏。';
    case '主轴': return '将叶轮的低速旋转动力传递给齿轮箱。';
    case '主轴承': return '支撑主轴，承受叶轮传来的轴向和径向载荷，确保平稳旋转。';
    case '齿轮箱': return '将主轴的低转速提升到发电机所需的高转速。';
    case '机械刹车': return '作为气动刹车的后备，用于在维护期间锁定叶轮或在极端情况下紧急制动。';
    case '发电机': return '将齿轮箱传来的高速机械能转化为电能。';
    case '变流器': return '将发电机产生的不稳定交流电转换为电网所需的稳定频率和电压的交流电。';
    case '偏航系统': return '根据风向标的信号，主动旋转机舱使其始终对准风向，以最大化捕获风能。';
    case '底架': return '机舱的基础结构，承载机舱内部所有重型组件。';
    case '机舱罩': return '保护机舱内部组件免受风雨侵蚀，并提供隔音效果。';
    case '液压装置': return '为变桨系统、机械刹车和偏航系统等提供高压液压动力。';
    case '控制柜': return '风机的“大脑”，包含各种控制器、传感器接口和通信设备，负责监控和控制风机运行。';
    case '起重机': return '用于在机舱内吊装和维护较小的零部件。';
    case '升降机': return '安装在塔筒内部，方便维护人员安全、快速地到达机舱进行检修。';
    default: return '该组件的详细信息暂未提供。';
  }
}

function getSubPartInfo(subPart: string) {
  switch (subPart) {
    case '导流罩':
      return [
        { label: '设备型号', value: 'SY-SP-14M', tooltip: '导流罩的具体型号标识' },
        { label: '生产厂家', value: '山东双一科技股份有限公司', tooltip: '制造该导流罩的企业' }
      ];
    case '叶片':
      return [
        { label: '设备型号', value: 'S72', tooltip: '风机叶片的具体型号标识' },
        { label: '生产厂家', value: '株洲时代新材料科技有限公司', tooltip: '制造该风机叶片的企业' },
        { label: '叶片材料', value: '玻璃钢', tooltip: '制造叶片所使用的主要复合材料' },
        { label: '叶片长度', value: '72m', tooltip: '单根叶片从根部到尖端的直线长度' },
        { label: '叶尖线速度', value: '85.6m/s', tooltip: '风机在额定转速下，叶片尖端的线速度' },
        { label: '扫风面积', value: '16742㎡', tooltip: '叶片旋转一周所覆盖的圆形区域面积' }
      ];
    case '气动刹车':
      return [
        { label: '设备型号', value: 'BSAK-3000', tooltip: '气动刹车系统的具体型号标识' },
        { label: '生产厂家', value: '斯文堡机械有限公司', tooltip: '制造该气动刹车系统的企业' }
      ];
    case '轮毂':
      return [
        { label: '设备型号', value: 'MySE14.0-Hub', tooltip: '风机轮毂的具体型号标识' },
        { label: '生产厂家', value: '明阳智能有限公司', tooltip: '制造该风机轮毂的企业' }
      ];
    case '变桨系统':
      return [
        { label: '设备型号', value: 'FSE-OT', tooltip: '变桨系统的具体型号标识' },
        { label: '生产厂家', value: '丹麦福瑞兹舒尔能源有限公司', tooltip: '制造该变桨系统的企业' }
      ];
    case '主轴':
      return [
        { label: '设备型号', value: 'JL-42CrMo4-14M', tooltip: '主轴的具体型号标识' },
        { label: '生产厂家', value: '金雷科技股份公司', tooltip: '制造该主轴的企业' }
      ];
    case '主轴承':
      return [
        { label: '设备型号', value: 'FAG-TRB-2400', tooltip: '主轴承的具体型号标识' },
        { label: '生产厂家', value: '舍弗勒有限公司', tooltip: '制造该主轴承的企业' },
        { label: '轴承形式', value: '滑动轴承', tooltip: '主轴承的结构形式' },
        { label: '轴承润滑方式', value: '自动润滑', tooltip: '主轴承的润滑方式' }
      ];
    case '齿轮箱':
      return [
        { label: '设备型号', value: 'PZAB3549', tooltip: '齿轮箱的具体型号标识' },
        { label: '生产厂家', value: '威极能风力驱动有限公司', tooltip: '制造该齿轮箱的企业' },
        { label: '齿轮级数', value: '3级', tooltip: '齿轮箱内部的传动级数' },
        { label: '齿轮传动比率', value: '0.0076', tooltip: '齿轮箱的输入转速与输出转速之比' },
        { label: '额定转矩', value: '3795kNm', tooltip: '齿轮箱在额定工况下能传递的最大转矩' }
      ];
    case '机械刹车':
      return [
        { label: '设备型号', value: 'DADH80-A', tooltip: '机械刹车的具体型号标识' },
        { label: '生产厂家', value: '焦作制动器集团股份有限公司', tooltip: '制造该机械刹车的企业' }
      ];
    case '发电机':
      return [
        { label: '设备型号', value: 'JGRA-560LM-04', tooltip: '发电机的具体型号标识' },
        { label: '生产厂家', value: '西门子有限公司', tooltip: '制造该发电机的企业' },
        { label: '额定功率', value: '4250kW', tooltip: '发电机在额定工况下的输出功率' },
        { label: '额定电压', value: '750kV', tooltip: '发电机在额定工况下的输出电压' },
        { label: '额定电流', value: '3273.1A', tooltip: '发电机在额定工况下的输出电流' },
        { label: '防护等级', value: 'IP54', tooltip: '发电机外壳的防护等级，防尘防溅水' },
        { label: '额定转速（转速范围）', value: '1450(600-800)rpm', tooltip: '发电机的额定转速及正常运行转速范围' },
        { label: '并网转速', value: '600rpm', tooltip: '发电机开始向电网输送电能时的转速' },
        { label: '绝缘耐热等级', value: 'F', tooltip: '发电机绝缘材料的耐热等级' },
        { label: '电机极数', value: '4极', tooltip: '发电机定子绕组的磁极数' },
        { label: '电机频率范围', value: '45-60Hz', tooltip: '发电机输出交流电的频率范围' },
        { label: '功率因数（1/4 额定功率）', value: '0.65', tooltip: '发电机在1/4额定功率下的功率因数' },
        { label: '功率因数（1/2 额定功率）', value: '0.8', tooltip: '发电机在1/2额定功率下的功率因数' },
        { label: '功率因数（3/4 额定功率）', value: '0.84', tooltip: '发电机在3/4额定功率下的功率因数' },
        { label: '功率因数（额定功率）', value: '0.88', tooltip: '发电机在满载额定功率下的功率因数' }
      ];
    case '变流器':
      return [
        { label: '设备型号', value: 'WD 1000-06L04', tooltip: '变流器的具体型号标识' },
        { label: '生产厂家', value: '维谛技术有限公司', tooltip: '制造该变流器的企业' },
        { label: '视在功率', value: '4939kVA', tooltip: '变流器在额定工况下的视在功率' },
        { label: '额定输出电压', value: '690V', tooltip: '变流器输出至电网的额定交流电压' },
        { label: '额定输出电流', value: '4132A', tooltip: '变流器输出至电网的额定交流电流' },
        { label: '输出频率变化范围', value: '47-53Hz', tooltip: '变流器输出交流电的允许频率波动范围' },
        { label: '防护等级', value: 'IP54', tooltip: '变流器外壳的防护等级' },
        { label: '冷却方式', value: '液冷', tooltip: '变流器内部功率器件的散热方式' }
      ];
    case '偏航系统':
      return [
        { label: '设备型号', value: 'TMB', tooltip: '偏航系统的具体型号标识' },
        { label: '生产厂家', value: '成都天马精密机械有限公司', tooltip: '制造该偏航系统的企业' },
        { label: '偏航控制方式', value: '变频电动偏航', tooltip: '控制机舱偏航旋转的技术方式' }
      ];
    case '底架':
      return [
        { label: '设备型号', value: 'DH-QT400-14M', tooltip: '机舱底架的具体型号标识' },
        { label: '生产厂家', value: '大连重工', tooltip: '制造该机舱底架的企业' }
      ];
    case '机舱罩':
      return [
        { label: '设备型号', value: 'FY-FRP-14M', tooltip: '机舱罩的具体型号标识' },
        { label: '生产厂家', value: '溧阳市飞跃机电有限公司', tooltip: '制造该机舱罩的企业' }
      ];
    case '液压装置':
      return [
        { label: '设备型号', value: 'FST', tooltip: '液压装置的具体型号标识' },
        { label: '生产厂家', value: '海卓泰克液压技术有限公司', tooltip: '制造该液压装置的企业' }
      ];
    case '控制柜':
      return [
        { label: '设备型号', value: 'WPTC-4000', tooltip: '控制柜的具体型号标识' },
        { label: '生产厂家', value: '上海电气集团股份有限公司', tooltip: '制造该控制柜的企业' },
        { label: '额定频率', value: '50Hz', tooltip: '控制柜适用的电网额定频率' },
        { label: '额定电压', value: '690V', tooltip: '控制柜适用的额定工作电压' },
        { label: '额定电流', value: '200A', tooltip: '控制柜的额定工作电流' }
      ];
    case '起重机':
      return [
        { label: '设备型号', value: 'NLD-5T-14M', tooltip: '起重机的具体型号标识' },
        { label: '生产厂家', value: '纽科伦（新乡）起重机有限公司', tooltip: '制造该起重机的企业' },
        { label: '技术规格（起吊重量等）', value: '600kg', tooltip: '起重机的最大安全起吊重量' }
      ];
    case '升降机':
      return [
        { label: '设备型号', value: 'L600-H145-S14', tooltip: '升降机的具体型号标识' },
        { label: '生产厂家', value: '中际联合（北京）科技股份有限公司', tooltip: '制造该升降机的企业' }
      ];
    default: return [];
  }
}

function getWeatherInfo(code: number) {
  if (code === 0) return { desc: '晴朗', icon: <Sun className="text-yellow-400" size={28} /> };
  if (code >= 1 && code <= 3) return { desc: '多云', icon: <Cloud className="text-slate-300" size={28} /> };
  if (code === 45 || code === 48) return { desc: '雾', icon: <CloudFog className="text-slate-400" size={28} /> };
  if (code >= 51 && code <= 55) return { desc: '毛毛雨', icon: <CloudDrizzle className="text-blue-300" size={28} /> };
  if (code >= 61 && code <= 65) return { desc: '雨', icon: <CloudRain className="text-blue-400" size={28} /> };
  if (code >= 71 && code <= 75) return { desc: '雪', icon: <CloudSnow className="text-white" size={28} /> };
  if (code >= 95) return { desc: '雷阵雨', icon: <CloudLightning className="text-purple-400" size={28} /> };
  return { desc: '未知', icon: <Cloud className="text-slate-400" size={28} /> };
}
