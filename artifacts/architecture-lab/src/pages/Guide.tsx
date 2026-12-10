import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlayCircle, ShieldAlert, Copy, RefreshCcw, RotateCcw } from "lucide-react";

export default function Guide() {
  const steps = [
    {
      icon: PlayCircle,
      title: "1. The Happy Path",
      description: "Navigate to the Simulation Lab and submit the synthetic referral. This is a browser-local simulation backed by best-effort localStorage—not a real API or clinical integration. With the outage off, the initial worker attempt moves it from Queued to Delivered."
    },
    {
      icon: ShieldAlert,
      title: "2. Downstream Outage",
      description: "Toggle 'Simulate Downstream Outage' ON and submit another referral. The worker makes an initial attempt, then three deterministic retries after 2, 4, and 8 seconds. There is no jitter in this demo; the referral reaches Dead Letter after those retries fail."
    },
    {
      icon: Copy,
      title: "3. Duplicate Prevention",
      description: "Reuse an Idempotency Key for an existing referral. The same key with the same payload prevents a duplicate; reusing that key with changed payload fields produces a conflict. Referrals and keys remain in this browser until Reset State or browser storage is cleared."
    },
    {
      icon: RotateCcw,
      title: "4. Replay the Last Valid Payload",
      description: "After a valid submission, use Replay to send the last valid payload again. The form can rotate the next auto-generated key after submit, but Replay intentionally repeats the last valid payload so the duplicate/conflict behavior is easy to inspect."
    },
    {
      icon: RefreshCcw,
      title: "5. Dead-Letter Recovery",
      description: "Leave the outage on until a referral completes its initial attempt plus 3 retries and moves to Dead Letter. Toggle the outage off, then click Redrive. Redrive returns it to the queue and resets its retry attempt count."
    }
  ];

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-8 fade-in">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-4">Five-Minute Interactive Demo</h1>
        <p className="text-muted-foreground">
          Follow these steps in the browser-local Simulation Lab. It is a best-effort demonstration of resilience patterns, not a production service.
        </p>
      </div>

      <div className="space-y-6 relative">
        <div className="absolute left-6 top-8 bottom-8 w-px bg-border hidden md:block"></div>
        
        {steps.map((step, index) => (
          <div key={index} className="relative z-10 flex gap-6 md:items-center">
            <div className="shrink-0 hidden md:flex w-12 h-12 rounded-full bg-card border border-border items-center justify-center shadow-sm">
              <step.icon className="w-5 h-5 text-primary" />
            </div>
            <Card className="flex-1 border-primary/10 hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <span className="md:hidden text-primary"><step.icon className="w-4 h-4"/></span>
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link href="/lab">
          <Button size="lg" className="w-full md:w-auto px-12">
            Start Simulation Lab
          </Button>
        </Link>
      </div>
    </div>
  );
}
