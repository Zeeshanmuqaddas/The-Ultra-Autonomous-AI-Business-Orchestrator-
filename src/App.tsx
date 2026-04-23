import { useState, useRef, useEffect } from 'react';
import { 
  Terminal, Activity, DollarSign, Users, 
  BrainCircuit, Factory, Megaphone, Send,
  Server, Database, Workflow, AlertCircle,
  MessageSquare, Mail, Phone, ShoppingCart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
type AgentRole = 'sales' | 'ops' | 'finance' | 'growth';

interface OrchestrationDecision {
  intent: string;
  priority: 'high' | 'medium' | 'low';
  customer_value: 'low' | "medium" | "high";
  recommended_action: string;
  assigned_agent: AgentRole;
  automation: boolean;
  expected_revenue_impact: string;
  next_step: string;
  response_to_user: string;
}

interface EventLog {
  id: string;
  timestamp: Date;
  input: string;
  source: 'whatsapp' | 'email' | 'system' | 'web';
  decision: OrchestrationDecision | null;
  status: 'processing' | 'completed' | 'error';
}

export default function App() {
  const [events, setEvents] = useState<EventLog[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [systemRevenue, setSystemRevenue] = useState(145020.50);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const eventsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const processInput = async (input: string, source: EventLog['source'] = 'web') => {
    if (!input.trim() || isProcessing) return;

    const newEvent: EventLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      input,
      source,
      decision: null,
      status: 'processing',
    };

    setEvents((prev) => [...prev, newEvent]);
    setSelectedEventId(newEvent.id);
    setCustomInput('');
    setIsProcessing(true);

    try {
      const response = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input,
          memoryContext: {
            recent_purchases: 3,
            total_spent: 4500,
            vip_status: true,
            active_tickets: 0
          }
        }),
      });

      if (!response.ok) {
        throw new Error('API Request Failed');
      }

      const decision: OrchestrationDecision = await response.json();

      setEvents((prev) =>
        prev.map((e) =>
          e.id === newEvent.id
            ? { ...e, decision, status: 'completed' }
            : e
        )
      );

      // Simulate revenue impact if relevant
      if (decision.expected_revenue_impact.includes('$')) {
        const val = decision.expected_revenue_impact.replace(/[^0-9.-]+/g,"");
        if (parseFloat(val)) {
           setSystemRevenue(prev => prev + parseFloat(val) * 0.1); // add 10% of expected
        }
      }

    } catch (error) {
      console.error('Error orchestrating:', error);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === newEvent.id
            ? { ...e, status: 'error' }
            : e
        )
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSimulate = (scenario: string) => {
    processInput(scenario, 'whatsapp');
  };

  const selectedEvent = events.find(e => e.id === selectedEventId) || events[events.length - 1];

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-teal-50 font-sans selection:bg-teal-500/30 overflow-hidden flex flex-col">
      {/* HEADER */}
      <header className="h-16 border-b border-teal-900/40 bg-[#0f1115] flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
            <BrainCircuit className="size-5 text-teal-400" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-widest text-teal-50 uppercase">Ultra Autonomous</h1>
            <p className="text-[10px] text-teal-500/60 uppercase tracking-widest font-mono">Business Orchestrator OS</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-10">
           <div className="hidden md:flex gap-1 items-center bg-teal-950/30 border border-teal-900/50 rounded-full px-4 py-1.5 backdrop-blur-sm">
             <Activity className="size-3.5 text-teal-500 animate-pulse" />
             <span className="text-xs font-mono text-teal-300">SYSTEM: ONLINE</span>
             <span className="text-[10px] text-teal-500/50 ml-2">LATENCY: 42ms</span>
           </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] text-teal-500/60 uppercase tracking-wider font-mono">Total Rev Generated</p>
            <p className="font-mono font-bold text-teal-300 text-lg flex items-center justify-end">
              <DollarSign className="size-4 opacity-50" />
              {systemRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 relative">
        
        {/* LEFT PANEL : System Agents & Analytics */}
        <aside className="hidden lg:flex lg:col-span-3 border-r border-teal-900/30 bg-[#0c0d10] flex-col p-6 overflow-y-auto">
          <h2 className="text-xs font-mono text-teal-500/70 mb-4 uppercase tracking-widest">Multi-Agent Cluster</h2>
          
          <div className="space-y-3">
            <AgentCard name="Sales AI" role="sales" icon={ShoppingCart} status="active" load={84} />
            <AgentCard name="Operations AI" role="ops" icon={Factory} status="active" load={32} />
            <AgentCard name="Finance AI" role="finance" icon={DollarSign} status="idle" load={12} />
            <AgentCard name="Growth AI" role="growth" icon={Megaphone} status="active" load={65} />
          </div>

          <div className="mt-8">
            <h2 className="text-xs font-mono text-teal-500/70 mb-4 uppercase tracking-widest">Infrastructure</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-teal-200/60">
                  <Database className="size-4" /> Vector Memory
                </div>
                <span className="font-mono text-teal-400 text-xs">24.5GB</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-teal-200/60">
                  <Server className="size-4" /> Redis Cache
                </div>
                <span className="font-mono text-teal-400 text-xs">98% HIT</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-teal-200/60">
                  <Workflow className="size-4" /> Celery Workers
                </div>
                <span className="font-mono text-teal-400 text-xs">12/12</span>
              </div>
            </div>
          </div>
        </aside>

        {/* MIDDLE PANEL : Live Stream & Input */}
        <main className="col-span-1 lg:col-span-4 border-r border-teal-900/30 flex flex-col bg-[#0a0a0c] relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/10 via-background to-background pointer-events-none" />
          
          <div className="px-6 py-4 border-b border-teal-900/30 flex justify-between items-center bg-[#0c0d10]/80 backdrop-blur z-10 w-full">
            <h2 className="text-xs font-mono text-teal-400 flex items-center gap-2">
              <Terminal className="size-4" /> INGESTION GATEWAY
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 z-10 custom-scrollbar pb-32">
            <AnimatePresence initial={false}>
              {events.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  onClick={() => setSelectedEventId(event.id)}
                  className={`border rounded-lg p-4 cursor-pointer transition-all duration-300 relative overflow-hidden group
                    ${selectedEventId === event.id 
                       ? 'bg-teal-950/40 border-teal-500/50 shadow-[0_0_15px_rgba(20,184,166,0.1)]' 
                       : 'bg-[#101216] border-teal-900/30 hover:border-teal-700/50 hover:bg-[#13151a]'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                     <div className="flex items-center gap-2">
                       {event.source === 'whatsapp' ? <MessageSquare className="size-3.5 text-green-400" /> :
                        event.source === 'email' ? <Mail className="size-3.5 text-blue-400" /> :
                        <Terminal className="size-3.5 text-teal-500/70" />}
                       <span className="text-[10px] font-mono text-teal-500/70 uppercase">
                         {event.source} • {event.timestamp.toLocaleTimeString()}
                       </span>
                     </div>
                     <StatusBadge status={event.status} />
                  </div>
                  <p className="text-sm text-teal-100 leading-relaxed max-w-[95%] truncate">"{event.input}"</p>
                  
                  {event.decision && (
                     <div className="mt-3 pt-3 border-t border-teal-900/30 flex items-center gap-4 text-xs font-mono">
                       <span className={`px-2 py-0.5 rounded flex items-center gap-1
                        ${event.decision.assigned_agent === 'sales' ? 'bg-orange-500/10 text-orange-400' :
                          event.decision.assigned_agent === 'finance' ? 'bg-emerald-500/10 text-emerald-400' :
                          event.decision.assigned_agent === 'growth' ? 'bg-blue-500/10 text-blue-400' :
                          'bg-purple-500/10 text-purple-400'}`}>
                         {event.decision.assigned_agent.toUpperCase()}
                       </span>
                       <span className="text-teal-500/60 truncate flex-1">{event.decision.recommended_action}</span>
                     </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={eventsEndRef} />
            
            {events.length === 0 && (
               <div className="h-full flex flex-col items-center justify-center text-teal-500/40 font-mono text-xs space-y-4 text-center mt-20">
                 <Server className="size-10 opacity-20" />
                 <p>GATEWAY READY.<br/>AWAITING EXTERNAL STIMULI.</p>
                 <div className="flex flex-col gap-2 w-full max-w-xs mt-6">
                    <button onClick={() => handleSimulate("I need to upgrade my enterprise plan, who can I talk to?")} className="px-3 py-2 border border-teal-900/50 rounded hover:bg-teal-900/30 transition-colors text-left text-teal-400 hover:text-teal-300">"Upgrade my plan..."</button>
                    <button onClick={() => handleSimulate("My last payment failed and my service stopped.")} className="px-3 py-2 border border-teal-900/50 rounded hover:bg-teal-900/30 transition-colors text-left text-teal-400 hover:text-teal-300">"Payment failed..."</button>
                    <button onClick={() => handleSimulate("How much is this specific pair of shoes in bulk?")} className="px-3 py-2 border border-teal-900/50 rounded hover:bg-teal-900/30 transition-colors text-left text-teal-400 hover:text-teal-300">"Bulk buy inquiry..."</button>
                 </div>
               </div>
            )}
          </div>

          <div className="absolute bottom-0 w-full p-4 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c] to-transparent z-20">
             <div className="relative flex items-center">
               <input
                 type="text"
                 value={customInput}
                 onChange={(e) => setCustomInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && processInput(customInput)}
                 placeholder="Simulate incoming transmission..."
                 className="w-full bg-[#101216] border border-teal-900/50 rounded-lg pl-4 pr-12 py-3.5 text-sm text-teal-100 placeholder:text-teal-800 focus:outline-none focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/50 transition-all font-mono shadow-2xl"
                 disabled={isProcessing}
               />
               <button 
                 onClick={() => processInput(customInput)}
                 disabled={isProcessing || !customInput.trim()}
                 className="absolute right-2 p-2 bg-teal-500/10 text-teal-400 hover:bg-teal-500/20 disabled:opacity-50 disabled:hover:bg-teal-500/10 rounded-md transition-colors"
               >
                 {isProcessing ? <Activity className="size-4 animate-spin" /> : <Send className="size-4" />}
               </button>
             </div>
          </div>
        </main>

        {/* RIGHT PANEL : AI Decision Matrix (The Brain) */}
        <aside className="hidden lg:flex lg:col-span-5 bg-[#0a0a0d] flex-col overflow-hidden relative">
          <div className="px-6 py-4 border-b border-teal-900/30 flex justify-between items-center bg-[#0c0d10]/80 backdrop-blur shrink-0 z-10 w-full">
            <h2 className="text-xs font-mono text-teal-400 flex items-center gap-2">
              <BrainCircuit className="size-4" /> DECISION ENGINE SYNAPSE
            </h2>
            {selectedEvent?.status === 'processing' && (
              <span className="text-[10px] font-mono text-teal-500 animate-pulse">COMPUTING ACTION VECTORS...</span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 font-mono text-sm leading-relaxed custom-scrollbar">
            {selectedEvent ? (
              selectedEvent.status === 'processing' ? (
                <div className="flex flex-col items-center justify-center h-full text-teal-600 space-y-6">
                  <div className="relative">
                    <Activity className="size-16 animate-pulse opacity-20 relative z-10" />
                    <div className="absolute inset-0 border-2 border-teal-500/20 rounded-full animate-ping" />
                  </div>
                  <div className="text-center space-y-2">
                     <p className="text-teal-400">ANALYZING CONTEXT</p>
                     <p className="text-xs opacity-50">Querying Vector Memory...</p>
                     <p className="text-xs opacity-50">Evaluating CLV Models...</p>
                  </div>
                </div>
              ) : selectedEvent.status === 'completed' && selectedEvent.decision ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  
                  {/* High Level Metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricBox label="PRIORITY" value={selectedEvent.decision.priority} 
                      color={selectedEvent.decision.priority === 'high' ? 'text-red-400' : 'text-yellow-400'} />
                    <MetricBox label="CUSTOMER VAL" value={selectedEvent.decision.customer_value} color="text-teal-300" />
                    <MetricBox label="INTENT" value={selectedEvent.decision.intent} color="text-teal-100" />
                    <MetricBox label="AGENT DUMP" value={selectedEvent.decision.assigned_agent} color="text-purple-400" />
                  </div>

                  {/* Core Action */}
                  <div className="bg-[#101216] border border-teal-900/30 rounded-lg p-5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-teal-500/50" />
                    <h3 className="text-[10px] text-teal-500/60 uppercase tracking-widest mb-2 font-sans">Strategic Action</h3>
                    <p className="text-teal-50 text-lg">{selectedEvent.decision.recommended_action}</p>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-teal-500/60">Automation:</span>
                        {selectedEvent.decision.automation ? (
                           <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded flex items-center gap-1">
                             <Workflow className="size-3" /> ENABLED
                           </span>
                        ) : (
                           <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded">DISABLED</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-teal-500/60">Expected Rev:</span>
                        <span className="text-emerald-400 font-bold">{selectedEvent.decision.expected_revenue_impact}</span>
                      </div>
                    </div>
                  </div>

                  {/* Next Step & Response */}
                  <div className="space-y-4">
                     <div className="border border-teal-900/20 rounded-lg p-4 bg-[#0c0d10]/50">
                       <h3 className="text-[10px] text-teal-500/60 uppercase tracking-widest mb-2">Next System Step</h3>
                       <p className="text-teal-200 text-sm"> {">>"} {selectedEvent.decision.next_step}</p>
                     </div>
                     
                     <div className="border border-teal-900/20 rounded-lg p-4 bg-[#0c0d10]/50">
                       <h3 className="text-[10px] text-teal-500/60 uppercase tracking-widest mb-2 flex items-center justify-between">
                         Generated Response
                         <span className="text-teal-500/40">[{selectedEvent.source}]</span>
                       </h3>
                       <div className="bg-[#0a0a0c] p-3 rounded border border-teal-900/40 text-teal-100 text-sm italic">
                         "{selectedEvent.decision.response_to_user}"
                       </div>
                     </div>
                  </div>
                  
                  {/* JSON Dump view */}
                  <div className="mt-8 pt-4 border-t border-teal-900/30">
                    <h3 className="text-[10px] text-teal-500/60 uppercase tracking-widest mb-3">Raw JSON Schema</h3>
                    <pre className="text-[10px] text-teal-600 bg-[#08080a] p-4 rounded-lg overflow-x-auto border border-teal-950">
                      {JSON.stringify(selectedEvent.decision, null, 2)}
                    </pre>
                  </div>

                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-400 p-4 bg-red-500/10 rounded border border-red-500/20">
                  <AlertCircle className="size-5" />
                  SYSTEM FAULT DETECTED DURING ORCHESTRATION.
                </div>
              )
            ) : (
               <div className="flex flex-col items-center justify-center h-full text-teal-800/20 space-y-4">
                 <BrainCircuit className="size-24" />
                 <p className="text-xs tracking-widest uppercase text-teal-500/30">System Idle. Select an event.</p>
               </div>
            )}
          </div>
        </aside>
      </div>

    </div>
  );
}

// Subcomponents

function AgentCard({ name, role, icon: Icon, status, load }: { name: string, role: string, icon: any, status: 'active' | 'idle', load: number }) {
  return (
    <div className="bg-[#101216] border border-teal-900/30 rounded-lg p-3 hover:border-teal-700/50 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded ${
            role === 'sales' ? 'bg-orange-500/10 text-orange-400' :
            role === 'finance' ? 'bg-emerald-500/10 text-emerald-400' :
            role === 'growth' ? 'bg-blue-500/10 text-blue-400' :
            'bg-purple-500/10 text-purple-400'
          }`}>
            <Icon className="size-3.5" />
          </div>
          <span className="text-sm text-teal-100 font-medium">{name}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`size-2 rounded-full ${status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-teal-800'}`} />
        </div>
      </div>
      <div>
        <div className="flex justify-between text-[10px] text-teal-500/60 font-mono mb-1">
          <span>TASK LOAD</span>
          <span>{load}%</span>
        </div>
        <div className="h-1 bg-teal-950 rounded-full overflow-hidden">
          <div className="h-full bg-teal-500/50 rounded-full" style={{ width: `${load}%` }} />
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: EventLog['status'] }) {
  if (status === 'processing') return <span className="flex items-center gap-1.5 text-[10px] text-yellow-500 font-mono"><Activity className="size-3 animate-spin"/> INGESTING</span>
  if (status === 'error') return <span className="flex items-center gap-1 text-[10px] text-red-500 font-mono">FAULT</span>
  return <span className="flex items-center gap-1 text-[10px] text-teal-500 font-mono">RESOLVED</span>
}

function MetricBox({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="bg-[#0c0d10] border border-teal-900/30 rounded p-3 flex flex-col items-center justify-center text-center">
      <span className="text-[9px] text-teal-500/60 uppercase tracking-widest font-sans mb-1">{label}</span>
      <span className={`text-xs uppercase font-bold ${color} truncate max-w-full`}>{value}</span>
    </div>
  )
}

