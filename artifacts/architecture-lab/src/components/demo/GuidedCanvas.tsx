import { Button } from "@/components/ui/button";
import { Send, CheckCircle2, AlertTriangle, RefreshCcw, RotateCcw, Copy } from "lucide-react";

export function GuidedCanvas({ step, state, targetReferral, targetId, sendError, onSend, onToggleOutage, onRedrive, onSendDuplicate }: any) {
  const status = targetReferral?.status;

  return (
    <div className="w-full max-w-lg space-y-8">
      
      <div className="bg-background rounded-2xl shadow-sm border border-border overflow-hidden">
        <div className="bg-muted p-4 border-b border-border flex items-center justify-between">
          <span className="font-semibold text-sm">Simulation View</span>
          <span className="text-xs font-mono text-muted-foreground">ID: {targetId}</span>
        </div>
        
        <div className="p-8 min-h-[300px] flex flex-col items-center justify-center space-y-6">
          
          {step === 1 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto">
                <Send className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-sm text-muted-foreground max-w-[250px]">
                Ready to send.
              </p>
            </div>
          )}

          {step === 2 && !targetReferral && (
            <div className="text-center space-y-4">
              <Button onClick={onSend} size="lg" className="rounded-full" data-testid="button-send">
                <Send className="w-4 h-4 mr-2" /> Send Referral
              </Button>
              {sendError && (
                <p className="text-sm text-destructive font-medium animate-in fade-in">{sendError}</p>
              )}
            </div>
          )}
          
          {step === 2 && targetReferral && (
            <div className="text-center space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="font-medium text-emerald-600 dark:text-emerald-400">Accepted</p>
              <p className="text-sm text-muted-foreground">Held in memory only.</p>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-6 w-full">
              {!state.isOutage && (!targetReferral || status === 'delivered') && (
                <Button onClick={onToggleOutage} variant="destructive" className="rounded-full w-full" data-testid="button-simulate-outage">
                  <AlertTriangle className="w-4 h-4 mr-2" /> Simulate Destination Outage
                </Button>
              )}
              
              {state.isOutage && !targetReferral && (
                <div className="space-y-4">
                  <Button onClick={onSend} className="rounded-full w-full" variant="outline" data-testid="button-send">
                    <Send className="w-4 h-4 mr-2" /> Send with Outage Active
                  </Button>
                  {sendError && (
                    <p className="text-sm text-destructive font-medium animate-in fade-in">{sendError}</p>
                  )}
                </div>
              )}

              {targetReferral && (
                <div className="p-4 rounded-lg border border-border bg-muted/50 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Status</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      status === 'queued' ? 'bg-blue-100 text-blue-700' :
                      status === 'retrying' ? 'bg-amber-100 text-amber-700' :
                      status === 'dead-letter' ? 'bg-red-100 text-red-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Attempts: {targetReferral.attemptCount} / 4</p>
                    {targetReferral.nextRetryAt && (
                      <p className="text-amber-600">Retrying soon (exponential backoff)</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="text-center space-y-6 w-full">
              {state.isOutage && (
                <Button onClick={onToggleOutage} className="rounded-full w-full bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="button-recover">
                  <RefreshCcw className="w-4 h-4 mr-2" /> Recover Destination System
                </Button>
              )}

              {!state.isOutage && targetReferral?.status === 'dead-letter' && (
                <Button onClick={onRedrive} className="rounded-full w-full" variant="outline" data-testid="button-redrive">
                  <RotateCcw className="w-4 h-4 mr-2" /> Redrive Dead Letter
                </Button>
              )}
              
              {!state.isOutage && targetReferral?.status === 'retrying' && (
                <div className="p-4 rounded-lg border border-border bg-muted/50 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Status</span>
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-700">
                      RETRYING
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">Waiting for next backoff tick...</p>
                </div>
              )}

              {!state.isOutage && targetReferral?.status === 'delivered' && (
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="font-medium text-emerald-600">Delivered</p>
                  <Button onClick={onSendDuplicate} className="rounded-full mt-4" variant="secondary" data-testid="button-duplicate">
                    <Copy className="w-4 h-4 mr-2" /> Send Exact Duplicate
                  </Button>
                  {sendError && (
                    <p className="text-sm text-destructive font-medium animate-in fade-in">{sendError}</p>
                  )}
                </div>
              )}
              
              <div className="w-full text-left bg-muted p-3 rounded text-xs font-mono max-h-32 overflow-y-auto mt-4">
                {state.events.slice(0,3).map((e: any) => (
                  <div key={e.id} className="mb-1 text-muted-foreground">
                    <span className={e.type === 'error' || e.type === 'warning' ? 'text-amber-500' : 'text-primary'}>[{e.action}]</span> {e.detail}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Walkthrough Complete</h3>
              <p className="text-sm text-muted-foreground">Ready for enterprise implementation discussions.</p>
            </div>
          )}

        </div>
      </div>
      
    </div>
  );
}
