import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGuidedSimulation } from "@/hooks/use-guided-simulation";
import { ChevronRight, ChevronLeft, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { GuidedContent } from "@/components/demo/GuidedContent";
import { GuidedCanvas } from "@/components/demo/GuidedCanvas";
import { TechnicalDetails } from "@/components/demo/TechnicalDetails";

export default function Home() {
  const { state, submitReferral, toggleOutage, redrive, resetSimulation } = useGuidedSimulation();
  const [step, setStep] = useState(0);
  const [demoIdA, setDemoIdA] = useState("");
  const [demoIdB, setDemoIdB] = useState("");
  const [showTechnical, setShowTechnical] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    const title = "Enterprise Architecture | Reliable Integration";
    const description = "A guided walkthrough of enterprise architecture for reliable information exchange across departments.";
    
    document.title = title;
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", description);
    
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    
    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", description);
  }, []);

  useEffect(() => {
    if (step === 0 && !demoIdA) {
      setDemoIdA(`SIM-${Math.floor(10000 + Math.random() * 90000)}`);
      setDemoIdB(`SIM-${Math.floor(10000 + Math.random() * 90000)}`);
    }
  }, [step, demoIdA]);

  const startDemo = () => {
    resetSimulation();
    setDemoIdA(`SIM-${Math.floor(10000 + Math.random() * 90000)}`);
    setDemoIdB(`SIM-${Math.floor(10000 + Math.random() * 90000)}`);
    setStep(1);
    setShowTechnical(false);
    setSendError(null);
  };

  const nextStep = () => {
    setStep(s => Math.min(5, s + 1));
    setSendError(null);
  };
  
  const prevStep = () => {
    setStep(s => Math.max(0, s - 1));
    setSendError(null);
  };

  const targetId = step >= 3 ? demoIdB : demoIdA;
  const targetReferral = state.referrals.find(r => r.patientId === targetId);

  const handleSend = () => {
    setSendError(null);
    const success = submitReferral({ 
      patientId: targetId, 
      specialty: "Cardiology", 
      priority: "routine", 
      idempotencyKey: `idem_${targetId}` 
    });
    if (!success) {
      setSendError("Validation failed: Must use SIM-XXXXX format.");
    }
  };

  if (step === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 animate-in fade-in duration-700">
        <div className="w-full max-w-2xl mx-auto text-center space-y-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground text-balance">
            Enterprise Architecture
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground text-balance">
            A guided walkthrough of enterprise architecture for reliable information exchange across departments.
          </p>
          <div className="pt-8">
            <Button size="lg" className="rounded-full px-8 text-lg h-14" onClick={startDemo} data-testid="button-start-demo">
              Start guided demo
            </Button>
          </div>
          
          <div className="pt-24 space-y-4">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Explore Details</p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link href="/architecture" className="text-primary hover:underline underline-offset-4">Architecture</Link>
              <Link href="/decisions" className="text-primary hover:underline underline-offset-4">Decisions</Link>
              <Link href="/lab" className="text-primary hover:underline underline-offset-4">Full Simulation Lab</Link>
              <Link href="/guide" className="text-primary hover:underline underline-offset-4">Guide</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full">
      <div className="w-full md:w-[45%] flex flex-col border-r border-border bg-card p-6 md:p-10 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <span className="text-sm font-medium text-muted-foreground">Step {step} of 5</span>
          <Button variant="ghost" size="sm" onClick={startDemo} className="h-8 text-muted-foreground" data-testid="button-restart">
            <RotateCcw className="w-4 h-4 mr-2" /> Restart
          </Button>
        </div>
        
        <div className="flex-1 space-y-8">
          <GuidedContent step={step} targetReferral={targetReferral} />
          
          <div className="mt-8 border-t border-border pt-6">
            <button 
              onClick={() => setShowTechnical(!showTechnical)}
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full text-left"
            >
              {showTechnical ? <ChevronUp className="w-4 h-4 mr-2" /> : <ChevronDown className="w-4 h-4 mr-2" />}
              Example Implementation Details
            </button>
            <AnimatePresence>
              {showTechnical && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }} 
                  animate={{ height: "auto", opacity: 1 }} 
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 text-sm text-muted-foreground space-y-3 pb-2">
                    <TechnicalDetails />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between mt-auto">
          <Button variant="outline" onClick={prevStep} data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button onClick={nextStep} disabled={step === 5} data-testid="button-next">
            Next <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
      
      <div className="w-full md:w-[55%] bg-muted/30 p-6 md:p-10 flex flex-col items-center justify-center">
        <GuidedCanvas 
          step={step} 
          state={state} 
          targetReferral={targetReferral} 
          targetId={targetId}
          sendError={sendError}
          onSend={handleSend}
          onSendDuplicate={handleSend}
          onToggleOutage={toggleOutage}
          onRedrive={() => { setSendError(null); targetReferral && redrive(targetReferral.id); }}
        />
      </div>
    </div>
  );
}
