import React from 'react';
import { SimulatorProvider, useSimulator } from './context/SimulatorContext';
import Terminal from './components/Terminal';
import Topology from './components/Topology';
import CheatSheet from './components/CheatSheet';
import ProgressPanel from './components/ProgressPanel';
import DeviceConfigs from './components/DeviceConfigs';
import { Cpu, RefreshCw, Trophy, Zap, ChevronRight, CheckCircle2, Play, Lock, BookOpen } from 'lucide-react';

function Dashboard() {
  const {
    currentScenario,
    loadScenario,
    score,
    showCompleteModal,
    setShowCompleteModal,
    objectives
  } = useSimulator();

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja reiniciar as configurações deste laboratório? Todo o progresso será perdido.')) {
      loadScenario(currentScenario);
    }
  };

  const getSuccessMessage = () => {
    switch (currentScenario) {
      case 'vlans':
        return 'Você configurou com sucesso as VLANs de dados (10) e voz (20), isolou as portas de acesso, aplicou regras de segurança física de Camada 2 (Port-Security) e configurou o entroncamento Trunk 802.1Q no Catalyst 2960!';
      case 'wireless':
        return 'Parabéns! Você ativou as interfaces físicas de rádio e estabeleceu conexões corporativas criptografadas com segurança WPA2-PSK no Access Point Autônomo Cisco!';
      case 'voip':
        return 'Fantástico! Você configurou a Voice VLAN, segregou o tráfego de dados e voz na mesma interface e estabeleceu a linha de confiança de QoS no telefone IP!';
      default:
        return 'Laboratório concluído com sucesso!';
    }
  };

  const handleNextLevel = () => {
    setShowCompleteModal(false);
    if (currentScenario === 'vlans') {
      loadScenario('wireless');
    } else if (currentScenario === 'wireless') {
      loadScenario('voip');
    } else {
      loadScenario('vlans'); // loop back or stay
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col">
      
      {/* Dashboard Top Header */}
      <header className="bg-[#0b0f19] border-b border-cisco-border px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none shadow-md">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cisco-blue/15 border border-cisco-blue/30 text-cisco-blue">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              Cisco IOS Training Lab <span className="text-xs bg-cisco-blue/20 text-cisco-blue px-2 py-0.5 rounded font-mono border border-cisco-blue/30">v1.2</span>
            </h1>
            <p className="text-xs text-slate-400">Simulador CLI Interativo de Equipamentos Cisco Catalyst e Wireless AP</p>
          </div>
        </div>

        {/* Tab Selector (Training Modes) */}
        <div className="flex bg-[#0f172a] p-1 rounded-lg border border-cisco-border text-xs md:text-sm">
          <button
            onClick={() => loadScenario('vlans')}
            className={`px-4 py-2 rounded-md font-semibold transition-all flex items-center space-x-2 ${
              currentScenario === 'vlans'
                ? 'bg-cisco-blue text-white shadow-glow-blue'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>VLANs & Switching</span>
          </button>
          <button
            onClick={() => loadScenario('wireless')}
            className={`px-4 py-2 rounded-md font-semibold transition-all flex items-center space-x-2 ${
              currentScenario === 'wireless'
                ? 'bg-cisco-blue text-white shadow-glow-blue'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Wireless / AP</span>
          </button>
          <button
            onClick={() => loadScenario('voip')}
            className={`px-4 py-2 rounded-md font-semibold transition-all flex items-center space-x-2 ${
              currentScenario === 'voip'
                ? 'bg-cisco-blue text-white shadow-glow-blue'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>VoIP & QoS</span>
          </button>
        </div>

        {/* Actions & Global Progress */}
        <div className="flex items-center space-x-4">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all"
            title="Resetar progresso do cenário"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Resetar</span>
          </button>
        </div>

      </header>

      {/* Main Content Workspace Layout */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
        
        {/* Left Column: Cheat Sheet Guide */}
        <div className="lg:col-span-1 h-[calc(100vh-160px)] lg:h-auto min-h-[400px]">
          <CheatSheet />
        </div>

        {/* Middle Columns: Network Topology Diagram & Terminal CLI Console */}
        <div className="lg:col-span-2 flex flex-col gap-6 h-[calc(100vh-160px)] lg:h-auto min-h-[550px]">
          {/* Top Half: Network Map */}
          <div className="h-2/5 min-h-[220px]">
            <Topology />
          </div>
          {/* Bottom Half: CLI Terminal Console */}
          <div className="flex-1 min-h-[300px]">
            <Terminal />
          </div>
        </div>

        {/* Right Column: Progress Checklist & Settings Inspector */}
        <div className="lg:col-span-1 flex flex-col gap-6 h-[calc(100vh-160px)] lg:h-auto min-h-[400px]">
          {/* Top Half: Scenario Objectives */}
          <div className="h-1/2 min-h-[200px]">
            <ProgressPanel />
          </div>
          {/* Bottom Half: Config Inspector */}
          <div className="h-1/2 min-h-[200px]">
            <DeviceConfigs />
          </div>
        </div>

      </main>

      {/* Level Complete / Success Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-sans">
          <div className="w-full max-w-md bg-cisco-card border border-emerald-500/30 rounded-xl overflow-hidden shadow-2xl p-6 relative text-center">
            
            {/* Pulsing Trophy badge */}
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/30 mb-4 animate-bounce">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>

            <h2 className="text-xl font-extrabold text-white">Laboratório Concluído!</h2>
            <p className="text-xs text-emerald-400 font-mono font-bold tracking-wider mt-1 uppercase">Objetivos 100% Alcançados</p>

            <div className="my-5 p-4 rounded-lg bg-[#0f172a]/80 border border-slate-800 text-sm text-slate-300 text-left leading-relaxed">
              {getSuccessMessage()}
            </div>

            <div className="flex items-center justify-between mt-6 bg-[#0f172a] p-3 rounded-lg border border-slate-800/80 mb-6">
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Pontuação Adquirida</span>
                <span className="text-lg font-bold text-yellow-400 font-mono">+{score} Pontos</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-500">
                <Trophy className="w-5 h-5" />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCompleteModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all"
              >
                Revisar Lab
              </button>
              
              {currentScenario !== 'voip' ? (
                <button
                  onClick={handleNextLevel}
                  className="flex-1 py-2.5 rounded-lg bg-cisco-blue hover:bg-blue-600 text-xs font-bold text-white shadow-glow-blue transition-all flex items-center justify-center space-x-1"
                >
                  <span>Próximo Lab</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setShowCompleteModal(false);
                    loadScenario('vlans');
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-cisco-blue hover:bg-blue-600 text-xs font-bold text-white shadow-glow-blue transition-all flex items-center justify-center space-x-1"
                >
                  <span>Recomeçar Curso</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SimulatorProvider>
      <Dashboard />
    </SimulatorProvider>
  );
}
