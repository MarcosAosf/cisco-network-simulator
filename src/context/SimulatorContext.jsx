import React, { createContext, useContext, useState, useEffect } from 'react';

const SimulatorContext = createContext();

const INITIAL_VLANS = {
  1: { name: 'default', interfaces: ['fa0/2', 'fa0/3', 'fa0/4', 'fa0/6', 'fa0/7', 'fa0/8', 'fa0/9', 'fa0/10', 'fa0/11', 'fa0/12', 'fa0/13', 'fa0/14', 'fa0/15', 'fa0/16', 'fa0/17', 'fa0/18', 'fa0/19', 'fa0/20', 'fa0/21', 'fa0/22', 'fa0/23'] }
};

const INITIAL_INTERFACES = {
  'fa0/1': { mode: 'access', accessVlan: 1, voiceVlan: null, portSecurity: { enabled: false, max: 1, violation: 'shutdown' }, shutdown: false },
  'fa0/5': { mode: 'access', accessVlan: 1, voiceVlan: null, qosTrust: false, shutdown: false },
  'fa0/24': { mode: 'access', accessVlan: 1, voiceVlan: null, portSecurity: null, shutdown: false }
};

const SCENARIOS = {
  vlans: {
    id: 'vlans',
    title: 'VLANs & Switching',
    device: 'Switch',
    welcomeMessage: [
      '--- Cisco Catalyst 2960 Switch CLI Booted ---',
      'Cenário: Configuração de VLANs, Port-Security e Trunk.',
      'Objetivos:',
      '  1. Criar VLAN 10 (Sales) e VLAN 20 (Voice)',
      '  2. Configurar a interface Fa0/1 como acesso na VLAN 10',
      '  3. Habilitar Port-Security com configurações padrão na Fa0/1',
      '  4. Configurar a interface Fa0/24 como Trunk',
      'Pressione enter para começar. Digite "?" ou use a Cheat Sheet para comandos.'
    ],
    objectives: [
      { id: 'enable', text: 'Entrar no modo Privilegiado (enable)', completed: false, pts: 10 },
      { id: 'config_t', text: 'Entrar no modo Configuração Global (configure terminal)', completed: false, pts: 10 },
      { id: 'create_vlan10', text: 'Criar a VLAN 10 com o nome "Sales"', completed: false, pts: 20 },
      { id: 'create_vlan20', text: 'Criar a VLAN 20 com o nome "Voice"', completed: false, pts: 20 },
      { id: 'int_fa01', text: 'Selecionar a interface FastEthernet 0/1', completed: false, pts: 10 },
      { id: 'fa01_mode_access', text: 'Configurar Fa0/1 como modo access', completed: false, pts: 15 },
      { id: 'fa01_vlan10', text: 'Associar a interface Fa0/1 à VLAN 10', completed: false, pts: 15 },
      { id: 'port_security', text: 'Habilitar Port-Security na Fa0/1', completed: false, pts: 25 },
      { id: 'int_fa024', text: 'Selecionar a interface FastEthernet 0/24', completed: false, pts: 10 },
      { id: 'fa024_trunk', text: 'Configurar Fa0/24 como porta Trunk', completed: false, pts: 25 }
    ]
  },
  wireless: {
    id: 'wireless',
    title: 'Wireless / AP',
    device: 'AP',
    welcomeMessage: [
      '--- Cisco Autonomous Access Point CLI Booted ---',
      'Cenário: Configuração básica de interface de Rádio e SSID corporativo.',
      'Objetivos:',
      '  1. Entrar na interface de rádio Dot11Radio 0 e ativá-la (no shutdown)',
      '  2. Criar o SSID "Corporate" na interface',
      '  3. Configurar autenticação aberta e criptografia WPA2 com a senha "CiscoPassword123"',
      'Pressione enter para começar.'
    ],
    objectives: [
      { id: 'enable', text: 'Entrar no modo Privilegiado (enable)', completed: false, pts: 10 },
      { id: 'config_t', text: 'Entrar no modo Configuração Global (configure terminal)', completed: false, pts: 10 },
      { id: 'int_d0', text: 'Selecionar a interface Dot11Radio 0', completed: false, pts: 15 },
      { id: 'no_shutdown', text: 'Ativar a interface de rádio (no shutdown)', completed: false, pts: 20 },
      { id: 'config_ssid', text: 'Criar o SSID "Corporate"', completed: false, pts: 25 },
      { id: 'auth_open', text: 'Configurar autenticação aberta no SSID', completed: false, pts: 15 },
      { id: 'key_mgmt', text: 'Configurar WPA2 key-management no SSID', completed: false, pts: 20 },
      { id: 'wpa_psk', text: 'Definir senha do WPA-PSK como "CiscoPassword123"', completed: false, pts: 25 }
    ]
  },
  voip: {
    id: 'voip',
    title: 'Telefonia VoIP & QoS',
    device: 'Switch',
    welcomeMessage: [
      '--- Cisco Catalyst 2960 Switch CLI Booted ---',
      'Cenário: Configuração de Telefonia IP (Voice VLAN) e QoS no switch.',
      'Objetivos:',
      '  1. Habilitar QoS globalmente',
      '  2. Configurar a interface Fa0/5 com dados na VLAN 10 e voz na VLAN 20',
      '  3. Configurar limite de confiança de QoS no telefone (trust cos)',
      'Pressione enter para começar.'
    ],
    objectives: [
      { id: 'enable', text: 'Entrar no modo Privilegiado (enable)', completed: false, pts: 10 },
      { id: 'config_t', text: 'Entrar no modo Configuração Global (configure terminal)', completed: false, pts: 10 },
      { id: 'qos_global', text: 'Habilitar QoS global no switch (mls qos)', completed: false, pts: 20 },
      { id: 'int_fa05', text: 'Selecionar a interface FastEthernet 0/5', completed: false, pts: 15 },
      { id: 'fa05_vlan10', text: 'Configurar a VLAN de dados 10 na Fa0/5', completed: false, pts: 20 },
      { id: 'fa05_voice_vlan20', text: 'Configurar a VLAN de voz 20 (Voice VLAN) na Fa0/5', completed: false, pts: 25 },
      { id: 'qos_trust', text: 'Habilitar confiança de QoS (mls qos trust cos ou auto qos)', completed: false, pts: 25 }
    ]
  }
};

export const SimulatorProvider = ({ children }) => {
  const [currentScenario, setCurrentScenario] = useState('vlans');
  const [terminalLog, setTerminalLog] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [hostname, setHostname] = useState('Switch');
  const [promptMode, setPromptMode] = useState('exec'); // 'exec', 'privileged', 'config', 'config-if', 'config-vlan', 'config-ssid'
  
  // Context states (used to track current focus in command line)
  const [activeInterface, setActiveInterface] = useState('');
  const [activeVlan, setActiveVlan] = useState(null);
  const [activeSsid, setActiveSsid] = useState('');

  // Device configuration databases
  const [vlans, setVlans] = useState(INITIAL_VLANS);
  const [interfaces, setInterfaces] = useState(INITIAL_INTERFACES);
  const [qosGlobal, setQosGlobal] = useState(false);
  const [radioEnabled, setRadioEnabled] = useState(false);
  const [ssids, setSsids] = useState({});

  // Gamification objectives
  const [objectives, setObjectives] = useState(SCENARIOS.vlans.objectives);
  const [score, setScore] = useState(0);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  // Load Scenario
  const loadScenario = (scenarioId) => {
    const scenario = SCENARIOS[scenarioId];
    setCurrentScenario(scenarioId);
    setHostname(scenario.device);
    setPromptMode('exec');
    setActiveInterface('');
    setActiveVlan(null);
    setActiveSsid('');
    setTerminalLog(scenario.welcomeMessage.map(msg => ({ type: 'info', text: msg })));
    setCommandHistory([]);
    setHistoryIndex(-1);
    
    // Reset configs
    setVlans(INITIAL_VLANS);
    setInterfaces(INITIAL_INTERFACES);
    setQosGlobal(false);
    setRadioEnabled(false);
    setSsids({});
    
    // Reset objectives
    setObjectives(scenario.objectives.map(obj => ({ ...obj, completed: false })));
    setScore(0);
    setShowCompleteModal(false);
  };

  // Run on mount
  useEffect(() => {
    loadScenario('vlans');
  }, []);

  // Update score when objectives change
  useEffect(() => {
    const earned = objectives.reduce((acc, obj) => acc + (obj.completed ? obj.pts : 0), 0);
    setScore(earned);

    // Check level completion
    if (objectives.length > 0 && objectives.every(obj => obj.completed)) {
      setTimeout(() => {
        setShowCompleteModal(true);
      }, 500);
    }
  }, [objectives]);

  // Helper: complete objective
  const completeObjective = (id) => {
    setObjectives(prev => prev.map(obj => {
      if (obj.id === id && !obj.completed) {
        return { ...obj, completed: true };
      }
      return obj;
    }));
  };

  // Helper: check if command matches abbreviation
  // E.g., match("conf t", "configure terminal")
  const matches = (input, expected) => {
    const inputParts = input.toLowerCase().trim().split(/\s+/);
    const expectedParts = expected.toLowerCase().trim().split(/\s+/);
    
    if (inputParts.length !== expectedParts.length) return false;
    
    for (let i = 0; i < inputParts.length; i++) {
      if (!expectedParts[i].startsWith(inputParts[i])) {
        return false;
      }
    }
    return true;
  };

  // Generate IOS prompt representation
  const getPromptString = () => {
    const base = hostname;
    switch (promptMode) {
      case 'privileged': return `${base}#`;
      case 'config': return `${base}(config)#`;
      case 'config-if':
        const shortInt = activeInterface.toLowerCase().replace('fastethernet', 'Fa');
        return `${base}(config-if)#`;
      case 'config-vlan': return `${base}(config-vlan)#`;
      case 'config-ssid': return `${base}(config-ssid)#`;
      case 'exec':
      default: return `${base}>`;
    }
  };

  // Helper to format show run
  const getRunningConfig = () => {
    let lines = [];
    lines.push(`Current configuration : ${currentScenario === 'wireless' ? '987 bytes' : '1540 bytes'}`);
    lines.push('!');
    lines.push(`hostname ${hostname}`);
    lines.push('!');
    
    if (currentScenario === 'vlans' || currentScenario === 'voip') {
      if (qosGlobal) {
        lines.push('mls qos');
      }
      lines.push('!');
      
      // Output active VLANs
      Object.keys(vlans).forEach(vId => {
        if (vId !== '1') {
          lines.push(`vlan ${vId}`);
          if (vlans[vId].name) {
            lines.push(` name ${vlans[vId].name}`);
          }
        }
      });
      lines.push('!');

      // Output Interfaces config
      Object.keys(interfaces).forEach(iName => {
        const intf = interfaces[iName];
        lines.push(`interface ${iName.charAt(0).toUpperCase() + iName.slice(1)}`);
        if (intf.shutdown) {
          lines.push(' shutdown');
        }
        if (intf.mode === 'trunk') {
          lines.push(' switchport mode trunk');
        } else {
          lines.push(' switchport mode access');
          if (intf.accessVlan && intf.accessVlan !== 1) {
            lines.push(` switchport access vlan ${intf.accessVlan}`);
          }
          if (intf.voiceVlan) {
            lines.push(` switchport voice vlan ${intf.voiceVlan}`);
          }
        }
        if (intf.portSecurity?.enabled) {
          lines.push(' switchport port-security');
          if (intf.portSecurity.max !== 1) {
            lines.push(` switchport port-security maximum ${intf.portSecurity.max}`);
          }
          if (intf.portSecurity.violation !== 'shutdown') {
            lines.push(` switchport port-security violation ${intf.portSecurity.violation}`);
          }
        }
        if (intf.qosTrust) {
          lines.push(' mls qos trust cos');
        }
        lines.push('!');
      });
    } else if (currentScenario === 'wireless') {
      lines.push(`interface Dot11Radio 0`);
      if (!radioEnabled) {
        lines.push(' shutdown');
      }
      lines.push('!');
      
      Object.keys(ssids).forEach(ssidName => {
        const ssid = ssids[ssidName];
        lines.push(`dot11 ssid ${ssidName}`);
        if (ssid.auth === 'open') {
          lines.push('   authentication open');
        }
        if (ssid.keyManagement === 'wpa2') {
          lines.push('   authentication key-management wpa version 2');
        }
        if (ssid.psk) {
          lines.push(`   wpa-psk ascii 0 ${ssid.psk}`);
        }
        lines.push('!');
      });
    }
    
    lines.push('end');
    return lines;
  };

  // Command Execution Handler
  const executeCommand = (commandStr) => {
    const rawCmd = commandStr.trim();
    if (rawCmd === '') {
      // Just hit enter, show prompt
      setTerminalLog(prev => [...prev, { type: 'input', text: '', prompt: getPromptString() }]);
      return;
    }

    // Add command to log and history
    setTerminalLog(prev => [...prev, { type: 'input', text: rawCmd, prompt: getPromptString() }]);
    setCommandHistory(prev => {
      // Avoid consecutive duplicate commands
      if (prev.length > 0 && prev[prev.length - 1] === rawCmd) return prev;
      return [...prev, rawCmd];
    });
    setHistoryIndex(-1);

    const parts = rawCmd.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    
    // Help command
    if (cmd === '?' || cmd === 'help') {
      const generalHelp = [
        'Comandos gerais:',
        '  enable           - Entra no modo de privilégio (EXEC)',
        '  disable          - Sai do modo de privilégio',
        '  configure term   - Entra no modo de configuração global',
        '  exit             - Volta para o nível anterior',
        '  end              - Volta para o modo de privilégio (Switch#)',
        '  show run         - Mostra a configuração ativa',
        'Para comandos específicos de cada cenário, verifique a Cheat Sheet na barra lateral.'
      ];
      setTerminalLog(prev => [...prev, ...generalHelp.map(h => ({ type: 'info', text: h }))]);
      return;
    }

    // --- EXEC MODE ---
    if (promptMode === 'exec') {
      if (matches(rawCmd, 'enable')) {
        setPromptMode('privileged');
        completeObjective('enable');
        return;
      }
      // Unknown command in exec
      setTerminalLog(prev => [...prev, { type: 'error', text: '% Translating "' + cmd + '"... domain server not responding. Invalid input.' }]);
      return;
    }

    // --- PRIVILEGED MODE ---
    if (promptMode === 'privileged') {
      if (matches(rawCmd, 'disable')) {
        setPromptMode('exec');
        return;
      }
      
      if (matches(rawCmd, 'configure terminal') || matches(rawCmd, 'configure term') || rawCmd.toLowerCase() === 'conf t') {
        setPromptMode('config');
        completeObjective('config_t');
        return;
      }

      if (rawCmd.toLowerCase().startsWith('show ')) {
        const showSub = parts.slice(1).join(' ').toLowerCase();
        
        if (showSub.startsWith('run')) {
          const runConfigLines = getRunningConfig();
          setTerminalLog(prev => [...prev, ...runConfigLines.map(line => ({ type: 'info', text: line }))]);
          return;
        }
        
        if (showSub.startsWith('vlan')) {
          if (currentScenario === 'wireless') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% VLANs are not configured on this standalone Access Point.' }]);
            return;
          }
          const vlanLines = [
            'VLAN Name                             Status    Ports',
            '---- -------------------------------- --------- -------------------------------',
            ...Object.keys(vlans).map(vId => {
              const v = vlans[vId];
              const ports = v.interfaces ? v.interfaces.join(', ') : '';
              return `${vId.padEnd(4)} ${v.name.padEnd(32)} Active    ${ports}`;
            })
          ];
          setTerminalLog(prev => [...prev, ...vlanLines.map(line => ({ type: 'info', text: line }))]);
          return;
        }

        if (showSub.startsWith('int') || showSub.startsWith('interface')) {
          if (currentScenario === 'vlans' || currentScenario === 'voip') {
            const intLines = [
              'Port      Name               Status       Vlan       Duplex  Speed Type',
              ...Object.keys(interfaces).map(iName => {
                const intf = interfaces[iName];
                const status = intf.shutdown ? 'disabled' : 'connected';
                const vlan = intf.mode === 'trunk' ? 'trunk' : (intf.accessVlan || '1');
                return `${iName.padEnd(9)}                      ${status.padEnd(12)} ${vlan.toString().padEnd(10)} full    100BaseTX`;
              })
            ];
            setTerminalLog(prev => [...prev, ...intLines.map(line => ({ type: 'info', text: line }))]);
            return;
          } else {
            const status = radioEnabled ? 'up' : 'down';
            setTerminalLog(prev => [...prev, 
              { type: 'info', text: `Dot11Radio0 is ${status}, line protocol is ${status}` },
              { type: 'info', text: `  Hardware is Radio, address is 0019.2f4e.12a0` },
              { type: 'info', text: `  MTU 1500 bytes, BW 54000 Kbit/sec` }
            ]);
            return;
          }
        }

        setTerminalLog(prev => [...prev, { type: 'error', text: `% Unrecognized show option: "${showSub}"` }]);
        return;
      }

      if (cmd === 'exit') {
        setPromptMode('exec');
        return;
      }

      setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid input detected at \'^\' marker.' }]);
      return;
    }

    // --- GLOBAL CONFIG MODE ---
    if (promptMode === 'config') {
      if (cmd === 'exit') {
        setPromptMode('privileged');
        return;
      }
      if (cmd === 'end') {
        setPromptMode('privileged');
        return;
      }

      // vlan X
      if (cmd === 'vlan') {
        if (currentScenario === 'wireless') {
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Bridging or VLAN configuration is managed on the switch, not standalone AP.' }]);
          return;
        }
        const vlanId = parseInt(parts[1], 10);
        if (isNaN(vlanId) || vlanId < 1 || vlanId > 4094) {
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax error. Use: vlan <1-4094>' }]);
          return;
        }
        
        setActiveVlan(vlanId);
        setPromptMode('config-vlan');
        setVlans(prev => {
          if (prev[vlanId]) return prev;
          return {
            ...prev,
            [vlanId]: { name: `VLAN${vlanId.toString().padStart(4, '0')}`, interfaces: [] }
          };
        });
        return;
      }

      // mls qos
      if (cmd === 'mls' && parts[1]?.toLowerCase() === 'qos') {
        if (currentScenario !== 'voip') {
          setTerminalLog(prev => [...prev, { type: 'error', text: '% QoS command not relevant or supported in this scenario.' }]);
          return;
        }
        setQosGlobal(true);
        completeObjective('qos_global');
        setTerminalLog(prev => [...prev, { type: 'success', text: 'QoS globally enabled.' }]);
        return;
      }

      // interface X
      if (cmd === 'interface' || cmd === 'int') {
        const intName = parts.slice(1).join('').toLowerCase();
        
        if (currentScenario === 'vlans' || currentScenario === 'voip') {
          const validInts = ['fastethernet0/1', 'fa0/1', 'fastethernet0/5', 'fa0/5', 'fastethernet0/24', 'fa0/24'];
          if (!validInts.includes(intName)) {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid interface. Available: Fa0/1, Fa0/5, Fa0/24' }]);
            return;
          }
          
          let normalized = '';
          if (intName.includes('0/1')) {
            normalized = 'fa0/1';
            completeObjective('int_fa01');
          } else if (intName.includes('0/5')) {
            normalized = 'fa0/5';
            completeObjective('int_fa05');
          } else if (intName.includes('0/24')) {
            normalized = 'fa0/24';
            completeObjective('int_fa024');
          }
          
          setActiveInterface(normalized);
          setPromptMode('config-if');
          return;
        } else {
          // Wireless scenario
          const validRadio = ['dot11radio0', 'd0', 'dot11radio 0', 'dot110'];
          if (validRadio.some(r => intName.startsWith(r) || intName === 'd0' || intName === 'dot0')) {
            setActiveInterface('dot11radio0');
            setPromptMode('config-if');
            completeObjective('int_d0');
            return;
          }
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid interface. Available: Dot11Radio 0' }]);
          return;
        }
      }

      setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid input detected at \'^\' marker.' }]);
      return;
    }

    // --- VLAN CONFIG MODE ---
    if (promptMode === 'config-vlan') {
      if (cmd === 'exit') {
        setPromptMode('config');
        setActiveVlan(null);
        return;
      }
      if (cmd === 'end') {
        setPromptMode('privileged');
        setActiveVlan(null);
        return;
      }

      if (cmd === 'name') {
        const vlanName = parts.slice(1).join(' ').trim();
        if (!vlanName) {
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax: name <VLAN_NAME>' }]);
          return;
        }

        setVlans(prev => ({
          ...prev,
          [activeVlan]: { ...prev[activeVlan], name: vlanName }
        }));

        if (activeVlan === 10 && vlanName.toLowerCase() === 'sales') {
          completeObjective('create_vlan10');
        }
        if (activeVlan === 20 && vlanName.toLowerCase() === 'voice') {
          completeObjective('create_vlan20');
        }
        
        return;
      }

      setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid input detected at \'^\' marker.' }]);
      return;
    }

    // --- INTERFACE CONFIG MODE ---
    if (promptMode === 'config-if') {
      if (cmd === 'exit') {
        setPromptMode('config');
        return;
      }
      if (cmd === 'end') {
        setPromptMode('privileged');
        return;
      }

      // Switch interface options
      if (currentScenario === 'vlans' || currentScenario === 'voip') {
        // switchport mode access/trunk
        if (cmd === 'switchport' && parts[1]?.toLowerCase() === 'mode') {
          const modeVal = parts[2]?.toLowerCase();
          if (modeVal === 'access') {
            setInterfaces(prev => ({
              ...prev,
              [activeInterface]: { ...prev[activeInterface], mode: 'access' }
            }));
            
            if (activeInterface === 'fa0/1') {
              completeObjective('fa01_mode_access');
            }
            return;
          }
          if (modeVal === 'trunk') {
            if (activeInterface !== 'fa0/24') {
              setTerminalLog(prev => [...prev, { type: 'warning', text: 'Nota: Embora permitido, a Fa0/24 é a porta recomendada para Uplink/Trunk neste laboratório.' }]);
            }
            
            setInterfaces(prev => ({
              ...prev,
              [activeInterface]: { ...prev[activeInterface], mode: 'trunk' }
            }));
            
            if (activeInterface === 'fa0/24') {
              completeObjective('fa024_trunk');
            }
            return;
          }
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax error. Use: switchport mode access|trunk' }]);
          return;
        }

        // switchport access vlan X
        if (cmd === 'switchport' && parts[1]?.toLowerCase() === 'access' && parts[2]?.toLowerCase() === 'vlan') {
          const vId = parseInt(parts[3], 10);
          if (isNaN(vId)) {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax error. Use: switchport access vlan <vlan-id>' }]);
            return;
          }
          
          if (!vlans[vId]) {
            // Auto-create VLAN if configured, Cisco Catalyst does this!
            setVlans(prev => ({
              ...prev,
              [vId]: { name: `VLAN${vId.toString().padStart(4, '0')}`, interfaces: [] }
            }));
            setTerminalLog(prev => [...prev, { type: 'warning', text: `% Access VLAN ${vId} does not exist. Creating VLAN ${vId}...` }]);
          }

          // Move interface to new VLAN in db
          setInterfaces(prev => ({
            ...prev,
            [activeInterface]: { ...prev[activeInterface], accessVlan: vId }
          }));

          // Re-wire VLAN associations
          setVlans(prev => {
            const updated = { ...prev };
            Object.keys(updated).forEach(id => {
              updated[id].interfaces = updated[id].interfaces?.filter(i => i !== activeInterface) || [];
            });
            if (updated[vId]) {
              updated[vId].interfaces = [...(updated[vId].interfaces || []), activeInterface];
            }
            return updated;
          });

          if (activeInterface === 'fa0/1' && vId === 10) {
            completeObjective('fa01_vlan10');
          }
          if (activeInterface === 'fa0/5' && vId === 10) {
            completeObjective('fa05_vlan10');
          }

          return;
        }

        // switchport voice vlan X
        if (cmd === 'switchport' && parts[1]?.toLowerCase() === 'voice' && parts[2]?.toLowerCase() === 'vlan') {
          if (currentScenario !== 'voip') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Voice VLAN is only relevant for the VoIP Telephony scenario.' }]);
            return;
          }
          const vId = parseInt(parts[3], 10);
          if (isNaN(vId)) {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax: switchport voice vlan <vlan-id>' }]);
            return;
          }

          setInterfaces(prev => ({
            ...prev,
            [activeInterface]: { ...prev[activeInterface], voiceVlan: vId }
          }));

          if (activeInterface === 'fa0/5' && vId === 20) {
            completeObjective('fa05_voice_vlan20');
          }
          return;
        }

        // switchport port-security [options]
        if (cmd === 'switchport' && parts[1]?.toLowerCase() === 'port-security') {
          if (currentScenario !== 'vlans') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Port-Security is only requested in the VLANs & Switching scenario.' }]);
            return;
          }
          
          if (activeInterface !== 'fa0/1') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Port-Security only needs to be configured on the user access port Fa0/1.' }]);
            return;
          }

          // Check if interface mode is access first, Cisco requires this!
          if (interfaces[activeInterface].mode !== 'access') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Command rejected: FastEthernet0/1 is a dynamic or trunk port. Port-security is only allowed on access ports.' }]);
            return;
          }

          const option = parts[2]?.toLowerCase();
          
          if (!option) {
            // Toggle port security on
            setInterfaces(prev => ({
              ...prev,
              [activeInterface]: {
                ...prev[activeInterface],
                portSecurity: { ...prev[activeInterface].portSecurity, enabled: true }
              }
            }));
            completeObjective('port_security');
            setTerminalLog(prev => [...prev, { type: 'success', text: 'Port-Security enabled on interface.' }]);
            return;
          }

          if (option === 'maximum' || option === 'max') {
            const maxVal = parseInt(parts[3], 10);
            if (isNaN(maxVal) || maxVal < 1 || maxVal > 1024) {
              setTerminalLog(prev => [...prev, { type: 'error', text: '% Syntax: switchport port-security maximum <1-1024>' }]);
              return;
            }
            setInterfaces(prev => ({
              ...prev,
              [activeInterface]: {
                ...prev[activeInterface],
                portSecurity: { ...prev[activeInterface].portSecurity, enabled: true, max: maxVal }
              }
            }));
            return;
          }

          if (option === 'violation') {
            const action = parts[3]?.toLowerCase();
            if (action !== 'shutdown' && action !== 'restrict' && action !== 'protect') {
              setTerminalLog(prev => [...prev, { type: 'error', text: '% Syntax: switchport port-security violation shutdown|restrict|protect' }]);
              return;
            }
            setInterfaces(prev => ({
              ...prev,
              [activeInterface]: {
                ...prev[activeInterface],
                portSecurity: { ...prev[activeInterface].portSecurity, enabled: true, violation: action }
              }
            }));
            return;
          }

          setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid switchport port-security argument.' }]);
          return;
        }

        // QoS trust boundary: mls qos trust cos / auto qos voip cisco-phone
        if ((cmd === 'mls' && parts[1]?.toLowerCase() === 'qos' && parts[2]?.toLowerCase() === 'trust') || 
            (cmd === 'auto' && parts[1]?.toLowerCase() === 'qos' && parts[2]?.toLowerCase() === 'voip')) {
          if (currentScenario !== 'voip') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% QoS configurations are not required for this scenario.' }]);
            return;
          }
          if (activeInterface !== 'fa0/5') {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% QoS trust must be enabled on Fa0/5 (VoIP phone port).' }]);
            return;
          }

          // Make sure switchport mode is correct or just allow it
          setInterfaces(prev => ({
            ...prev,
            [activeInterface]: { ...prev[activeInterface], qosTrust: true }
          }));
          completeObjective('qos_trust');
          setTerminalLog(prev => [...prev, { type: 'success', text: 'QoS Trust boundary established (CoS trust).' }]);
          return;
        }

        // no shutdown
        if (cmd === 'no' && parts[1]?.toLowerCase() === 'shutdown') {
          setInterfaces(prev => ({
            ...prev,
            [activeInterface]: { ...prev[activeInterface], shutdown: false }
          }));
          return;
        }
        // shutdown
        if (cmd === 'shutdown') {
          setInterfaces(prev => ({
            ...prev,
            [activeInterface]: { ...prev[activeInterface], shutdown: true }
          }));
          return;
        }
      } 
      
      // AP interface options
      else if (currentScenario === 'wireless') {
        // no shutdown
        if (cmd === 'no' && parts[1]?.toLowerCase() === 'shutdown') {
          setRadioEnabled(true);
          completeObjective('no_shutdown');
          setTerminalLog(prev => [...prev, { type: 'success', text: '%LINK-5-CHANGED: Interface Dot11Radio0, changed state to up' }]);
          return;
        }
        // shutdown
        if (cmd === 'shutdown') {
          setRadioEnabled(false);
          setTerminalLog(prev => [...prev, { type: 'info', text: '%LINK-5-CHANGED: Interface Dot11Radio0, changed state to administratively down' }]);
          return;
        }

        // ssid Corporate
        if (cmd === 'ssid') {
          const ssidName = parts[1];
          if (!ssidName) {
            setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax: ssid <SSID_NAME>' }]);
            return;
          }

          setActiveSsid(ssidName);
          setPromptMode('config-ssid');
          setSsids(prev => {
            if (prev[ssidName]) return prev;
            return {
              ...prev,
              [ssidName]: { auth: null, keyManagement: null, psk: null }
            };
          });

          if (ssidName === 'Corporate') {
            completeObjective('config_ssid');
          }
          return;
        }
      }

      setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid input detected at \'^\' marker.' }]);
      return;
    }

    // --- SSID CONFIG MODE (AP Scenario only) ---
    if (promptMode === 'config-ssid') {
      if (cmd === 'exit') {
        setPromptMode('config-if');
        return;
      }
      if (cmd === 'end') {
        setPromptMode('privileged');
        return;
      }

      if (cmd === 'authentication' || cmd === 'auth') {
        const type = parts[1]?.toLowerCase();
        
        if (type === 'open') {
          setSsids(prev => ({
            ...prev,
            [activeSsid]: { ...prev[activeSsid], auth: 'open' }
          }));
          if (activeSsid === 'Corporate') {
            completeObjective('auth_open');
          }
          return;
        }
        
        if (type === 'key-management' || type === 'key') {
          // authentication key-management wpa version 2
          const isWpa2 = rawCmd.toLowerCase().includes('wpa version 2') || rawCmd.toLowerCase().includes('wpa v 2') || rawCmd.toLowerCase().includes('wpa2') || parts.slice(2).join(' ').toLowerCase().includes('wpa version 2');
          
          if (isWpa2) {
            setSsids(prev => ({
              ...prev,
              [activeSsid]: { ...prev[activeSsid], keyManagement: 'wpa2' }
            }));
            if (activeSsid === 'Corporate') {
              completeObjective('key_mgmt');
            }
            return;
          }
        }
        
        setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid authentication command. Try: authentication open | authentication key-management wpa version 2' }]);
        return;
      }

      // wpa-psk ascii 0 CiscoPassword123
      if (cmd === 'wpa-psk') {
        const passFormat = parts[1]?.toLowerCase(); // ascii
        const keyType = parts[2]; // 0 or 7
        const password = parts.slice(3).join(' ');

        if (passFormat !== 'ascii' || !password) {
          setTerminalLog(prev => [...prev, { type: 'error', text: '% Command syntax: wpa-psk ascii 0 <password>' }]);
          return;
        }

        setSsids(prev => ({
          ...prev,
          [activeSsid]: { ...prev[activeSsid], psk: password }
        }));

        if (activeSsid === 'Corporate' && password === 'CiscoPassword123') {
          completeObjective('wpa_psk');
        } else if (activeSsid === 'Corporate') {
          setTerminalLog(prev => [...prev, { type: 'warning', text: 'Nota: Senha aceita no SSID, mas verifique o valor exigido no laboratório ("CiscoPassword123")' }]);
        }

        return;
      }

      setTerminalLog(prev => [...prev, { type: 'error', text: '% Invalid input detected at \'^\' marker.' }]);
    }
  };

  return (
    <SimulatorContext.Provider value={{
      currentScenario,
      loadScenario,
      terminalLog,
      commandHistory,
      historyIndex,
      setHistoryIndex,
      promptMode,
      hostname,
      activeInterface,
      activeVlan,
      activeSsid,
      vlans,
      interfaces,
      qosGlobal,
      radioEnabled,
      ssids,
      objectives,
      score,
      showCompleteModal,
      setShowCompleteModal,
      executeCommand,
      getPromptString,
      scenariosList: Object.values(SCENARIOS)
    }}>
      {children}
    </SimulatorContext.Provider>
  );
};

export const useSimulator = () => {
  const context = useContext(SimulatorContext);
  if (!context) {
    throw new Error('useSimulator must be used within a SimulatorProvider');
  }
  return context;
};
