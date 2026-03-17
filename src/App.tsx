import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import { ThemeProvider, useTheme } from './ThemeContext';

function AppContent() {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [selectedSubPart, setSelectedSubPart] = useState<string | null>(null);
  const { isDark } = useTheme();

  return (
    <div className={`flex flex-col h-screen w-full overflow-hidden font-sans transition-colors duration-300 ${isDark ? 'bg-[#050810] text-slate-300' : 'bg-slate-50 text-slate-800'}`}>
      <Header 
        onSelectPart={setSelectedPart}
        onSelectSubPart={setSelectedSubPart}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          selectedPart={selectedPart} 
          onSelectPart={setSelectedPart}
          selectedSubPart={selectedSubPart}
          onSelectSubPart={setSelectedSubPart}
        />
        <main className="flex-1 overflow-hidden relative">
          <Dashboard 
            selectedPart={selectedPart}
            onSelectPart={setSelectedPart}
            selectedSubPart={selectedSubPart}
            onSelectSubPart={setSelectedSubPart}
          />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
