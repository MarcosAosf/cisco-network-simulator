import React from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { CheckCircle2, Circle, Trophy, Award, BarChart2 } from 'lucide-react';

export default function ProgressPanel() {
  const { currentScenario, objectives, score, scenariosList } = useSimulator();

  const activeScenario = scenariosList.find(s => s.id === currentScenario) || {};
  const totalObjectives = objectives.length;
  const completedObjectives = objectives.filter(o => o.completed).length;
  const percentage = totalObjectives > 0 ? Math.round((completedObjectives / totalObjectives) * 100) : 0;
  const totalPossiblePoints = objectives.reduce((acc, o) => acc + o.pts, 0);

  return (
    <div className="flex flex-col h-full bg-cisco-card border border-cisco-border rounded-lg overflow-hidden shadow-lg">
      
      {/* Title Header */}
      <div className="px-4 py-3 bg-[#1e293b]/50 border-b border-cisco-border flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Trophy className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-semibold text-slate-200">Progresso do Laboratório</span>
        </div>
        <div className="flex items-center space-x-1 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
          <Award className="w-3.5 h-3.5 text-yellow-500" />
          <span className="text-xs font-bold text-yellow-400 font-mono">{score} / {totalPossiblePoints} pts</span>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="p-4 bg-[#0f172a]/20 border-b border-cisco-border">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-bold text-slate-300">Conclusão de Etapas</span>
          <span className="text-xs font-mono font-bold text-emerald-400">{percentage}% ({completedObjectives}/{totalObjectives})</span>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cisco-blue to-emerald-500 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Objectives Checklist */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Metas de Configuração</h3>
        
        <div className="space-y-2.5">
          {objectives.map((obj) => (
            <div 
              key={obj.id} 
              className={`flex items-start p-2.5 rounded transition-colors ${
                obj.completed 
                  ? 'bg-emerald-500/5 border border-emerald-500/10' 
                  : 'bg-slate-900/40 border border-slate-800/60'
              }`}
            >
              {obj.completed ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5 mr-3" />
              ) : (
                <Circle className="w-4.5 h-4.5 text-slate-600 shrink-0 mt-0.5 mr-3" />
              )}
              
              <div className="flex-1 flex justify-between items-start">
                <span className={`text-xs leading-relaxed ${obj.completed ? 'text-slate-300 line-through decoration-slate-600' : 'text-slate-200'}`}>
                  {obj.text}
                </span>
                <span className={`text-[10px] font-mono px-1 rounded shrink-0 ml-2 ${
                  obj.completed 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  +{obj.pts}p
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
