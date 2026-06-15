import React from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { BookOpen, Copy, Check, ArrowRight } from 'lucide-react';

export default function CheatSheet() {
  const { currentScenario } = useSimulator();
  const [copiedId, setCopiedId] = React.useState(null);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const commands = {
    vlans: [
      { id: 'v_en', cmd: 'enable', desc: 'Entra no modo Privilegiado (Switch#)' },
      { id: 'v_conf', cmd: 'configure terminal', desc: 'Entra no modo de Configuração Global (Switch(config)#)' },
      { id: 'v_v10', cmd: 'vlan 10', desc: 'Cria e entra no modo de configuração da VLAN 10' },
      { id: 'v_n10', cmd: 'name Sales', desc: 'Nomeia a VLAN ativa como "Sales"' },
      { id: 'v_v20', cmd: 'vlan 20', desc: 'Cria a VLAN 20' },
      { id: 'v_n20', cmd: 'name Voice', desc: 'Nomeia a VLAN ativa como "Voice"' },
      { id: 'v_ifa1', cmd: 'interface fa0/1', desc: 'Entra no modo de interface FastEthernet 0/1' },
      { id: 'v_swacc', cmd: 'switchport mode access', desc: 'Configura a interface em modo de acesso' },
      { id: 'v_swv10', cmd: 'switchport access vlan 10', desc: 'Atribui a porta à VLAN 10' },
      { id: 'v_swps', cmd: 'switchport port-security', desc: 'Ativa o recurso de segurança de porta (Port-Security)' },
      { id: 'v_ifa24', cmd: 'interface fa0/24', desc: 'Seleciona a interface de Trunk (Uplink)' },
      { id: 'v_swtrk', cmd: 'switchport mode trunk', desc: 'Configura a porta em modo Trunk (Uplink)' }
    ],
    wireless: [
      { id: 'w_en', cmd: 'enable', desc: 'Entra no modo Privilegiado (AP#)' },
      { id: 'w_conf', cmd: 'configure terminal', desc: 'Entra no modo de Configuração Global' },
      { id: 'w_rad', cmd: 'interface dot11radio 0', desc: 'Seleciona a interface física de rádio 2.4GHz' },
      { id: 'w_noshut', cmd: 'no shutdown', desc: 'Ativa a interface (tira do modo administrativo down)' },
      { id: 'w_ssid', cmd: 'ssid Corporate', desc: 'Configura e entra na edição do SSID "Corporate"' },
      { id: 'w_auth', cmd: 'authentication open', desc: 'Define autenticação aberta (sem servidor RADIUS)' },
      { id: 'w_key', cmd: 'authentication key-management wpa version 2', desc: 'Habilita WPA2 para gerenciamento de chaves' },
      { id: 'w_psk', cmd: 'wpa-psk ascii 0 CiscoPassword123', desc: 'Define a senha WPA2 Pre-Shared Key' }
    ],
    voip: [
      { id: 'vo_en', cmd: 'enable', desc: 'Entra no modo Privilegiado' },
      { id: 'vo_conf', cmd: 'configure terminal', desc: 'Entra no modo de Configuração Global' },
      { id: 'vo_qos', cmd: 'mls qos', desc: 'Habilita o mecanismo de QoS globalmente no Switch' },
      { id: 'vo_ifa5', cmd: 'interface fa0/5', desc: 'Seleciona a interface conectada ao telefone IP' },
      { id: 'vo_data', cmd: 'switchport access vlan 10', desc: 'Define a VLAN 10 para dados (PC encadeado)' },
      { id: 'vo_voice', cmd: 'switchport voice vlan 20', desc: 'Define a VLAN 20 para voz (tráfego VoIP do telefone)' },
      { id: 'vo_trust', cmd: 'mls qos trust cos', desc: 'Configura o switch para confiar na marcação de prioridade CoS' }
    ]
  };

  const activeCommands = commands[currentScenario] || [];

  return (
    <div className="flex flex-col h-full bg-cisco-card border border-cisco-border rounded-lg overflow-hidden shadow-lg">
      <div className="px-4 py-3 bg-[#1e293b]/50 border-b border-cisco-border flex items-center space-x-2">
        <BookOpen className="w-4 h-4 text-emerald-400" />
        <span className="text-sm font-semibold text-slate-200">Guia de Comandos (Cheat Sheet)</span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <p className="text-xs text-slate-400 leading-relaxed mb-1">
          Copie ou clique nas setas para guiar suas configurações na console CLI.
        </p>

        <div className="space-y-2.5">
          {activeCommands.map((item) => (
            <div 
              key={item.id} 
              className="p-2.5 rounded bg-[#0f172a]/60 border border-slate-800/80 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between">
                <code className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded select-all">
                  {item.cmd}
                </code>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleCopy(item.cmd, item.id)}
                    className="p-1 rounded bg-[#1e293b] hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                    title="Copiar comando"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
