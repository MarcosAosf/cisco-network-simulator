import React, { useState, useRef, useEffect } from 'react';
import { useSimulator } from '../context/SimulatorContext';

const COMMAND_MAP = {
  exec: ['enable', 'help', '?'],
  privileged: ['disable', 'configure terminal', 'show running-config', 'show vlan brief', 'show interfaces status', 'exit', 'help', '?'],
  config: ['vlan ', 'interface ', 'exit', 'end', 'mls qos', 'help', '?'],
  'config-vlan': ['name ', 'exit', 'end', 'help', '?'],
  'config-if-switch': ['switchport mode access', 'switchport mode trunk', 'switchport access vlan ', 'switchport voice vlan ', 'switchport port-security', 'switchport port-security maximum ', 'switchport port-security violation ', 'no shutdown', 'shutdown', 'mls qos trust cos', 'auto qos voip cisco-phone', 'exit', 'end', 'help', '?'],
  'config-if-ap': ['no shutdown', 'shutdown', 'ssid ', 'exit', 'end', 'help', '?'],
  'config-ssid': ['authentication open', 'authentication key-management wpa version 2', 'wpa-psk ascii 0 ', 'exit', 'end', 'help', '?']
};

export default function Terminal() {
  const {
    currentScenario,
    terminalLog,
    commandHistory,
    historyIndex,
    setHistoryIndex,
    promptMode,
    getPromptString,
    executeCommand
  } = useSimulator();

  const [inputVal, setInputVal] = useState('');
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState([]);
  
  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto scroll to bottom when log updates
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLog]);

  // Focus terminal input on click anywhere inside terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Get current active commands list based on prompt mode and scenario
  const getActiveCommands = () => {
    if (promptMode === 'config-if') {
      return currentScenario === 'wireless' ? COMMAND_MAP['config-if-ap'] : COMMAND_MAP['config-if-switch'];
    }
    return COMMAND_MAP[promptMode] || [];
  };

  const handleKeyDown = (e) => {
    const activeCmds = getActiveCommands();

    // Enter Key
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(inputVal);
      setInputVal('');
      setAutocompleteSuggestions([]);
    }

    // Up Arrow: History Previous
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      
      let newIndex = historyIndex;
      if (newIndex === -1) {
        newIndex = commandHistory.length - 1;
      } else if (newIndex > 0) {
        newIndex -= 1;
      }
      
      setHistoryIndex(newIndex);
      setInputVal(commandHistory[newIndex]);
    }

    // Down Arrow: History Next
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      
      let newIndex = historyIndex + 1;
      if (newIndex < commandHistory.length) {
        setHistoryIndex(newIndex);
        setInputVal(commandHistory[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInputVal('');
      }
    }

    // Tab Key: Autocomplete / Suggestion
    else if (e.key === 'Tab') {
      e.preventDefault();
      const trimmedInput = inputVal.trim().toLowerCase();
      if (!trimmedInput) return;

      // Filter commands matching input prefix
      const matches = activeCmds.filter(cmd => cmd.toLowerCase().startsWith(trimmedInput));
      
      if (matches.length === 1) {
        // Complete single match
        setInputVal(matches[0]);
        setAutocompleteSuggestions([]);
      } else if (matches.length > 1) {
        // Show matching options
        setAutocompleteSuggestions(matches);
      }
    }
  };

  return (
    <div 
      className="flex flex-col h-full bg-[#070b13] border border-cisco-border rounded-lg overflow-hidden font-mono shadow-2xl transition-all duration-300 hover:border-cisco-blue"
      onClick={handleTerminalClick}
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#121927] border-b border-cisco-border select-none">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
          <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
          <span className="text-xs font-semibold text-slate-400 ml-2">IOS Terminal Console</span>
        </div>
        <div className="text-[10px] text-slate-500">9600 8-N-1 Serial</div>
      </div>

      {/* Terminal Log */}
      <div className="flex-1 p-4 overflow-y-auto text-sm space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {terminalLog.map((log, index) => {
          if (log.type === 'input') {
            return (
              <div key={index} className="flex items-baseline">
                <span className="text-slate-400 select-none mr-2 font-bold">{log.prompt}</span>
                <span className="text-white">{log.text}</span>
              </div>
            );
          }
          
          let colorClass = 'text-slate-300';
          if (log.type === 'error') colorClass = 'text-rose-500 font-medium';
          if (log.type === 'success') colorClass = 'text-emerald-400 font-medium';
          if (log.type === 'warning') colorClass = 'text-amber-400';
          if (log.type === 'info') colorClass = 'text-cisco-terminal opacity-95';

          return (
            <div key={index} className={`${colorClass} whitespace-pre-wrap`}>
              {log.text}
            </div>
          );
        })}

        {/* Autocomplete Help Hints */}
        {autocompleteSuggestions.length > 0 && (
          <div className="text-slate-400 text-xs py-1 px-2 bg-slate-900/60 rounded border border-slate-800 select-none">
            <span className="text-amber-500 mr-2">Sugestões:</span> 
            {autocompleteSuggestions.map((s, idx) => (
              <span 
                key={idx} 
                className="cursor-pointer hover:text-white hover:underline mr-3 inline-block"
                onClick={(e) => {
                  e.stopPropagation();
                  setInputVal(s);
                  setAutocompleteSuggestions([]);
                  inputRef.current?.focus();
                }}
              >
                {s}
              </span>
            ))}
          </div>
        )}

        {/* Current Input Prompt Line */}
        <div className="flex items-baseline pt-1">
          <span className="text-slate-400 select-none mr-2 font-bold">{getPromptString()}</span>
          <div className="flex-1 flex items-center relative">
            <input
              ref={inputRef}
              type="text"
              className="w-full bg-transparent text-white focus:outline-none caret-transparent"
              value={inputVal}
              onChange={(e) => {
                setInputVal(e.target.value);
                if (autocompleteSuggestions.length > 0) setAutocompleteSuggestions([]);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            {/* Custom blinking green cursor */}
            <div 
              className="absolute pointer-events-none h-4 w-2 bg-cisco-terminal animate-pulse" 
              style={{
                left: `${inputVal.length * 8.4}px`,
                bottom: '2px',
                display: document.activeElement === inputRef.current ? 'block' : 'none'
              }}
            />
          </div>
        </div>
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
