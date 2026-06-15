import React from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { Network, Server, Monitor, Shield, Radio, Laptop, PhoneCall, Cpu, Wifi } from 'lucide-react';

export default function Topology() {
  const { currentScenario, interfaces, radioEnabled, ssids, vlans, qosGlobal } = useSimulator();

  // VLAN Scenario values
  const intFa01 = interfaces['fa0/1'] || {};
  const intFa24 = interfaces['fa0/24'] || {};
  
  const fa01Connected = intFa01.mode === 'access' && intFa01.accessVlan === 10 && intFa01.portSecurity?.enabled;
  const fa24Trunked = intFa24.mode === 'trunk';

  // Wireless Scenario values
  const apRadioOn = radioEnabled;
  const hasCorporateSsid = ssids['Corporate'];
  const ssidConfigured = hasCorporateSsid && hasCorporateSsid.auth === 'open' && hasCorporateSsid.keyManagement === 'wpa2' && hasCorporateSsid.psk === 'CiscoPassword123';

  // VoIP Scenario values
  const intFa05 = interfaces['fa0/5'] || {};
  const voiceVlanConfigured = intFa05.accessVlan === 10 && intFa05.voiceVlan === 20;
  const qosConfigured = qosGlobal && intFa05.qosTrust;

  return (
    <div className="flex flex-col h-full bg-cisco-card border border-cisco-border rounded-lg overflow-hidden select-none shadow-lg">
      <div className="px-4 py-3 bg-[#1e293b]/50 border-b border-cisco-border flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Network className="w-4 h-4 text-cisco-blue" />
          <span className="text-sm font-semibold text-slate-200">Topologia de Rede Física e Lógica</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-slate-400">Live Feedback</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0f172a]/40 relative min-h-[300px]">
        {/* VLAN Scenario Graphic */}
        {currentScenario === 'vlans' && (
          <div className="w-full h-full flex flex-col justify-between items-center relative py-4">
            
            {/* Top Node: Trunk Switch/Router */}
            <div className="flex flex-col items-center z-10">
              <div className={`p-3 rounded-lg border bg-[#1e293b] flex items-center justify-center transition-all ${fa24Trunked ? 'border-cisco-blue shadow-glow-blue' : 'border-cisco-border'}`}>
                <Server className={`w-8 h-8 ${fa24Trunked ? 'text-cisco-blue' : 'text-slate-400'}`} />
              </div>
              <span className="text-xs font-semibold text-slate-300 mt-1">Core Switch / Uplink</span>
              <span className="text-[10px] text-slate-500 font-mono">Porta Fa0/24</span>
            </div>

            {/* Connecting lines - SVG Overlay */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
              {/* Trunk Link line */}
              <line 
                x1="50%" y1="18%" x2="50%" y2="48%" 
                stroke={fa24Trunked ? '#0d6efd' : '#475569'} 
                strokeWidth={fa24Trunked ? '3' : '2'}
                strokeDasharray={fa24Trunked ? 'none' : '4'}
                className={fa24Trunked ? 'animate-pulse' : ''}
              />
              {fa24Trunked && (
                <circle cx="50%" cy="33%" r="3" fill="#39ff14">
                  <animate attributeName="cy" from="18%" to="48%" dur="1.5s" repeatCount="indefinite" />
                </circle>
              )}

              {/* PC Access Link line */}
              <path 
                d="M 50% 55% L 50% 70% Q 50% 75% 35% 75% L 20% 75%" 
                fill="none" 
                stroke={fa01Connected ? '#10b981' : '#475569'} 
                strokeWidth="2"
                strokeDasharray={fa01Connected ? 'none' : '4'}
              />
              {fa01Connected && (
                <circle r="3" fill="#39ff14">
                  <animateMotion 
                    path="M 50% 55% L 50% 70% Q 50% 75% 35% 75% L 20% 75%" 
                    dur="2s" 
                    repeatCount="indefinite" 
                  />
                </circle>
              )}
            </svg>

            {/* Center Node: Switch Catalyst 2960 */}
            <div className="flex flex-col items-center z-10 my-4">
              <div className="px-5 py-3 rounded-lg border border-slate-700 bg-[#162032] flex items-center space-x-3 shadow-md">
                <Cpu className="w-6 h-6 text-cisco-blue" />
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-200">Catalyst 2960</div>
                  <div className="flex space-x-1.5 mt-1 select-none">
                    {/* Fa0/1 Port LED */}
                    <div className="flex flex-col items-center">
                      <span className={`w-2 h-2 rounded-full transition-all ${fa01Connected ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500'}`} />
                      <span className="text-[8px] text-slate-500 font-mono">1</span>
                    </div>
                    {/* Fa0/5 Port LED */}
                    <div className="flex flex-col items-center">
                      <span className="w-2 h-2 rounded-full bg-slate-600" />
                      <span className="text-[8px] text-slate-500 font-mono">5</span>
                    </div>
                    {/* Fa0/24 Port LED */}
                    <div className="flex flex-col items-center ml-2">
                      <span className={`w-2 h-2 rounded-full transition-all ${fa24Trunked ? 'bg-cisco-blue shadow-[0_0_8px_#0d6efd]' : 'bg-amber-500'}`} />
                      <span className="text-[8px] text-slate-500 font-mono">24</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Devices */}
            <div className="w-full flex justify-between px-6 z-10 mt-2">
              {/* Sales PC */}
              <div className="flex flex-col items-center">
                <div className={`p-2.5 rounded-lg border bg-[#1e293b] flex items-center justify-center transition-all ${fa01Connected ? 'border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'border-cisco-border'}`}>
                  <Monitor className={`w-6 h-6 ${fa01Connected ? 'text-emerald-500' : 'text-slate-500'}`} />
                </div>
                <span className="text-xs font-semibold text-slate-300 mt-1">Sales PC</span>
                <span className="text-[9px] text-slate-400 font-mono">VLAN 10 | Fa0/1</span>
                {intFa01.portSecurity?.enabled && (
                  <span className="mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-0.5">
                    <Shield className="w-2.5 h-2.5" />
                    <span>Port-Sec</span>
                  </span>
                )}
              </div>

              {/* Other Empty PC just for visual context */}
              <div className="flex flex-col items-center opacity-40">
                <div className="p-2.5 rounded-lg border border-cisco-border bg-[#1e293b] flex items-center justify-center">
                  <Monitor className="w-6 h-6 text-slate-500" />
                </div>
                <span className="text-xs font-semibold text-slate-300 mt-1">Default PC</span>
                <span className="text-[9px] text-slate-500 font-mono">VLAN 1 | Fa0/2</span>
              </div>
            </div>
          </div>
        )}

        {/* Wireless AP Scenario Graphic */}
        {currentScenario === 'wireless' && (
          <div className="w-full h-full flex flex-col justify-between items-center relative py-4">
            
            {/* Left side: Switch */}
            <div className="w-full flex justify-around items-center my-auto relative">
              <div className="flex flex-col items-center z-10">
                <div className="p-3 rounded-lg border border-slate-700 bg-[#162032] flex items-center justify-center shadow">
                  <Cpu className="w-6 h-6 text-slate-400" />
                </div>
                <span className="text-xs font-semibold text-slate-400 mt-1">Core Switch</span>
              </div>

              {/* Connection Switch to AP */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                <line 
                  x1="30%" y1="50%" x2="70%" y2="50%" 
                  stroke={apRadioOn ? '#10b981' : '#475569'} 
                  strokeWidth="2" 
                  strokeDasharray={apRadioOn ? 'none' : '4'}
                />
              </svg>

              {/* Right Side: Access Point */}
              <div className="flex flex-col items-center z-10">
                <div className={`p-3.5 rounded-full border bg-[#1e293b] flex items-center justify-center transition-all ${apRadioOn ? 'border-emerald-500 shadow-glow-green' : 'border-cisco-border'}`}>
                  <Radio className={`w-7 h-7 ${apRadioOn ? 'text-emerald-500' : 'text-slate-500'}`} />
                </div>
                <span className="text-xs font-semibold text-slate-300 mt-1">AP Autonomous</span>
                <span className="text-[9px] text-slate-400 font-mono">Dot11Radio 0</span>
              </div>
            </div>

            {/* Wireless Signals */}
            {apRadioOn && (
              <div className="absolute top-[40%] right-[20%] flex flex-col items-center">
                <Wifi className={`w-10 h-10 text-emerald-400/30 ${ssidConfigured ? 'text-emerald-400/90 animate-ping' : ''}`} />
                <span className="text-[9px] text-emerald-400 font-bold tracking-wider mt-1">SSID: {hasCorporateSsid ? 'Corporate' : 'N/A'}</span>
              </div>
            )}

            {/* Client Device at bottom */}
            <div className="z-10 mt-6 flex flex-col items-center">
              <div className={`p-3 rounded-lg border bg-[#1e293b] flex items-center justify-center transition-all ${ssidConfigured ? 'border-emerald-500 shadow-glow-green' : 'border-cisco-border'}`}>
                <Laptop className={`w-7 h-7 ${ssidConfigured ? 'text-emerald-500' : 'text-slate-500'}`} />
              </div>
              <span className="text-xs font-semibold text-slate-300 mt-1">Corp Laptop</span>
              <span className="text-[9px] text-slate-400 font-mono">
                {ssidConfigured ? 'Connected (WPA2-PSK)' : (apRadioOn ? 'Scanning SSID...' : 'Disconnected')}
              </span>
            </div>
          </div>
        )}

        {/* VoIP Scenario Graphic */}
        {currentScenario === 'voip' && (
          <div className="w-full h-full flex flex-col justify-between items-center relative py-4">
            
            {/* Top Node: Switch */}
            <div className="flex flex-col items-center z-10">
              <div className="px-4 py-2.5 rounded-lg border border-slate-700 bg-[#162032] flex items-center space-x-2.5 shadow-md">
                <Cpu className="w-6 h-6 text-cisco-blue" />
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-200">Switch VoIP Catalyst</div>
                  <div className="flex items-center space-x-1.5 mt-0.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${voiceVlanConfigured ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500'}`} />
                    <span className="text-[9px] text-slate-400 font-mono">Porta Fa0/5</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Connecting Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
              {/* Switch to IP Phone */}
              <line 
                x1="50%" y1="18%" x2="50%" y2="52%" 
                stroke={voiceVlanConfigured ? '#10b981' : '#475569'} 
                strokeWidth="2"
                strokeDasharray={voiceVlanConfigured ? 'none' : '4'}
              />
              
              {/* IP Phone to PC */}
              <line 
                x1="50%" y1="62%" x2="50%" y2="80%" 
                stroke={voiceVlanConfigured ? '#0d6efd' : '#475569'} 
                strokeWidth="2"
              />

              {/* Data Flow Animations */}
              {voiceVlanConfigured && (
                <>
                  {/* Voice Packet Flow (Green) */}
                  <circle cx="50%" cy="30%" r="3" fill="#10b981">
                    <animate attributeName="cy" from="18%" to="52%" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                  {/* Data Packet Flow (Blue) */}
                  <circle cx="50%" cy="45%" r="3" fill="#0d6efd">
                    <animate attributeName="cy" from="18%" to="80%" dur="2s" repeatCount="indefinite" />
                  </circle>
                </>
              )}
            </svg>

            {/* Mid Node: Cisco IP Phone */}
            <div className="flex flex-col items-center z-10 my-2">
              <div className={`p-2.5 rounded-lg border bg-[#1e293b] flex items-center justify-center transition-all ${voiceVlanConfigured ? 'border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.15)]' : 'border-cisco-border'}`}>
                <PhoneCall className={`w-6 h-6 ${voiceVlanConfigured ? 'text-emerald-500' : 'text-slate-500'}`} />
              </div>
              <span className="text-xs font-semibold text-slate-300 mt-1">Cisco IP Phone 7960</span>
              <span className="text-[9px] text-slate-400 font-mono">
                {voiceVlanConfigured ? 'Voice VLAN 20' : 'Waiting Voice VLAN...'}
              </span>
              {qosConfigured && (
                <span className="mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-cisco-blue/15 text-cisco-blue border border-cisco-blue/30 animate-pulse">
                  QoS Trust CoS Active
                </span>
              )}
            </div>

            {/* Bottom Node: Desktop PC (chained through the IP Phone) */}
            <div className="flex flex-col items-center z-10 mt-1">
              <div className="p-2.5 rounded-lg border border-cisco-border bg-[#1e293b] flex items-center justify-center">
                <Monitor className="w-5 h-5 text-slate-400" />
              </div>
              <span className="text-xs font-semibold text-slate-300 mt-1">Desktop PC</span>
              <span className="text-[9px] text-slate-400 font-mono">Data VLAN 10 (via Phone)</span>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
