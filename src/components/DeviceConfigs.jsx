import React from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { Settings, Shield, Server, Wifi, Layout, Radio } from 'lucide-react';

export default function DeviceConfigs() {
  const { currentScenario, vlans, interfaces, qosGlobal, radioEnabled, ssids } = useSimulator();

  return (
    <div className="flex flex-col h-full bg-cisco-card border border-cisco-border rounded-lg overflow-hidden shadow-lg">
      <div className="px-4 py-3 bg-[#1e293b]/50 border-b border-cisco-border flex items-center space-x-2">
        <Settings className="w-4 h-4 text-emerald-400" />
        <span className="text-sm font-semibold text-slate-200">Inspetor de Configurações do Equipamento</span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent text-xs">
        
        {/* Scenario 1: VLANs & Switching */}
        {(currentScenario === 'vlans' || currentScenario === 'voip') && (
          <>
            {/* VLAN Database Panel */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-400 flex items-center space-x-1.5">
                <Layout className="w-3.5 h-3.5 text-cisco-blue" />
                <span>Base de Dados VLAN (VLAN database)</span>
              </h4>
              
              <div className="border border-slate-800 rounded bg-[#0f172a]/40 overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] text-slate-400 text-left font-semibold uppercase tracking-wider">
                      <th className="p-2">ID</th>
                      <th className="p-2">Nome</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                    {Object.keys(vlans).map((id) => (
                      <tr key={id} className="hover:bg-slate-800/30">
                        <td className="p-2 font-bold text-emerald-400">{id}</td>
                        <td className="p-2">{vlans[id].name}</td>
                        <td className="p-2">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            Ativa
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ports Status Panel */}
            <div className="space-y-2 pt-2">
              <h4 className="font-semibold text-slate-400 flex items-center space-x-1.5">
                <Server className="w-3.5 h-3.5 text-cisco-blue" />
                <span>Configuração de Interfaces de Rede</span>
              </h4>

              <div className="border border-slate-800 rounded bg-[#0f172a]/40 overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] text-slate-400 text-left font-semibold uppercase tracking-wider">
                      <th className="p-2">Porta</th>
                      <th className="p-2">Modo</th>
                      <th className="p-2">VLAN Dados</th>
                      <th className="p-2">VLAN Voz</th>
                      <th className="p-2">Segurança (Port-Sec)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                    {Object.keys(interfaces).map((iName) => {
                      const intf = interfaces[iName];
                      return (
                        <tr key={iName} className="hover:bg-slate-800/30">
                          <td className="p-2 font-bold text-slate-200">{iName}</td>
                          <td className="p-2 uppercase">{intf.mode || 'access'}</td>
                          <td className="p-2 text-center md:text-left">{intf.mode === 'trunk' ? 'ALL' : (intf.accessVlan || '1')}</td>
                          <td className="p-2">{intf.voiceVlan || '-'}</td>
                          <td className="p-2">
                            {intf.portSecurity?.enabled ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1 w-max">
                                <Shield className="w-2.5 h-2.5" />
                                <span>Max: {intf.portSecurity.max} ({intf.portSecurity.violation})</span>
                              </span>
                            ) : (
                              <span className="text-slate-500 font-sans">Desativado</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* QoS Status */}
            {currentScenario === 'voip' && (
              <div className="p-3 border border-slate-800 rounded bg-[#0f172a]/40 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-300">Serviço de QoS Global</div>
                  <div className="text-[10px] text-slate-500 font-mono">MLS QoS Config</div>
                </div>
                <div>
                  {qosGlobal ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      ATIVADO (mls qos)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      DESATIVADO
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Scenario 2: Wireless/AP */}
        {currentScenario === 'wireless' && (
          <>
            {/* AP Interfaces Status */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-400 flex items-center space-x-1.5">
                <Radio className="w-3.5 h-3.5 text-cisco-blue" />
                <span>Status da Interface Wireless</span>
              </h4>

              <div className="p-3 border border-slate-800 rounded bg-[#0f172a]/40 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Dot11Radio 0</div>
                  <div className="text-[10px] text-slate-500 font-mono">Frequência: 2.4 GHz</div>
                </div>
                <div>
                  {radioEnabled ? (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_#10b981]">
                      ATIVADO (no shutdown)
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      ADMIN DOWN (shutdown)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* SSIDs Configured */}
            <div className="space-y-2 pt-2">
              <h4 className="font-semibold text-slate-400 flex items-center space-x-1.5">
                <Wifi className="w-3.5 h-3.5 text-cisco-blue" />
                <span>SSIDs Cadastrados</span>
              </h4>

              <div className="border border-slate-800 rounded bg-[#0f172a]/40 overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-800 text-[10px] text-slate-400 text-left font-semibold uppercase tracking-wider">
                      <th className="p-2">SSID Name</th>
                      <th className="p-2">Autenticação</th>
                      <th className="p-2">Criptografia (WPA)</th>
                      <th className="p-2">Senha PSK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                    {Object.keys(ssids).length > 0 ? (
                      Object.keys(ssids).map((name) => {
                        const s = ssids[name];
                        return (
                          <tr key={name} className="hover:bg-slate-800/30">
                            <td className="p-2 font-bold text-emerald-400">{name}</td>
                            <td className="p-2 uppercase">{s.auth || 'none'}</td>
                            <td className="p-2 uppercase">{s.keyManagement || 'none'}</td>
                            <td className="p-2 text-slate-400 select-all font-semibold">
                              {s.psk ? s.psk : <span className="text-slate-600 font-sans font-normal italic">Sem senha</span>}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="4" className="p-4 text-center text-slate-500 font-sans italic">
                          Nenhum SSID configurado na rádio.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
