import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useLearningRecord } from '@/hooks/use-learning-record';
import { Badge } from '@/components/ui/badge';
import { 
  Cloud, 
  Server,
  Globe, 
  Database, 
  MessageSquare, 
  ShieldCheck, 
  ActivitySquare,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Download,
  HelpCircle,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CloudPractice() {
  const { 
    record, 
    updateRecord, 
    exportRecord, 
    isLoaded, 
    loadError, 
    overwriteCorruptedData,
    saveStatus,
    retrySave
  } = useLearningRecord();

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 fade-in pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Cloud className="h-8 w-8 text-primary" />
          Cloud Practice Lab
        </h1>
        <p className="text-muted-foreground mt-2 max-w-3xl">
          Connect the browser-local simulation to enterprise cloud architecture decisions. Azure is
          the illustrative target for discussing asynchronous messaging, failure modes, standards
          and operating ownership; this lab guides those conversations without provisioning real
          resources.
        </p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge variant="secondary">Explained: Concepts & tradeoffs</Badge>
        <Badge variant="outline" className="border-blue-500 text-blue-500 bg-blue-500/10">Simulated: Browser behaviors</Badge>
        <Badge variant="outline" className="border-amber-500 text-amber-500 bg-amber-500/10">Externally configured: Production tasks</Badge>
      </div>

      {loadError && (
        <Alert variant="destructive" className="border-red-500/50 bg-red-500/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Learning Record Corrupted</AlertTitle>
          <AlertDescription className="space-y-4 mt-2">
            <p>We found invalid or malformed data in your browser storage. You can continue drafting in memory and export your work. The corrupted snapshot is preserved until you explicitly overwrite it.</p>
            {loadError.raw && (
              <div className="bg-background/50 p-2 rounded text-xs font-mono break-all overflow-hidden border border-red-500/20">
                {loadError.raw.slice(0, 150)}{loadError.raw.length > 150 ? '...' : ''}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <Button onClick={overwriteCorruptedData} variant="destructive" size="sm">
                Overwrite Corrupted Snapshot
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="architecture" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 h-auto">
          <TabsTrigger value="architecture" className="py-3">Architecture</TabsTrigger>
          <TabsTrigger value="exercises" className="py-3">Decision Exercises</TabsTrigger>
          <TabsTrigger value="checklist" className="py-3">Deployment Checklist</TabsTrigger>
          <TabsTrigger value="record" className="py-3">Learning Record</TabsTrigger>
        </TabsList>

        <TabsContent value="architecture" className="space-y-6 pt-6">
          <ArchitectureComparison />
        </TabsContent>

        <TabsContent value="exercises" className="space-y-6 pt-6">
          <Exercises />
        </TabsContent>

        <TabsContent value="checklist" className="space-y-6 pt-6">
          {isLoaded && (
            <DeploymentChecklist 
              record={record} 
              updateRecord={updateRecord} 
            />
          )}
        </TabsContent>

        <TabsContent value="record" className="space-y-6 pt-6">
          {isLoaded && (
            <LearningRecordView 
              record={record} 
              updateRecord={updateRecord} 
              exportRecord={exportRecord} 
              saveStatus={saveStatus}
              retrySave={retrySave}
              hasLoadError={!!loadError}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ArchitectureComparison() {
  return (
    <div className="space-y-6">
      <Alert>
        <HelpCircle className="h-4 w-4" />
        <AlertTitle>Illustrative Enterprise Architecture</AlertTitle>
        <AlertDescription>
          Azure is the illustrative target for the fictional enterprise case, not a claim about
          any real organization or an implemented environment. AWS and Google Cloud are comparison references
          only; nothing is provisioned or connected here. (Docs reviewed: 2026-09-14)
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Cloud className="h-6 w-6 text-primary" aria-hidden="true" />
              Azure (Illustrative Target)
            </CardTitle>
            <CardDescription>Illustrative enterprise track; no resources provisioned</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ResponsibilityRow 
              icon={<Globe />} 
              name="Ingress" 
              desc="Azure API Management / Application Gateway"
              link="https://learn.microsoft.com/en-us/azure/api-management/api-management-key-concepts"
            />
            <ResponsibilityRow 
              icon={<Server />} 
              name="Compute" 
              desc="Azure Functions / Container Apps"
              link="https://learn.microsoft.com/en-us/azure/azure-functions/functions-overview"
            />
            <ResponsibilityRow 
              icon={<MessageSquare />} 
              name="Queue" 
              desc="Azure Service Bus. Managed queueing, dead-lettering and at-least-once delivery; duplicate detection does not make downstream effects exactly-once."
              link="https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection"
            />
            <ResponsibilityRow 
              icon={<Database />} 
              name="State Storage" 
              desc="Azure SQL / Cosmos DB (Transactional Outbox)"
              link="https://learn.microsoft.com/en-us/azure/azure-sql/database/sql-database-paas-overview"
            />
            <ResponsibilityRow 
              icon={<ShieldCheck />} 
              name="Identity" 
              desc="Microsoft Entra ID with managed identity"
              link="https://learn.microsoft.com/en-us/entra/fundamentals/whatis"
            />
            <ResponsibilityRow 
              icon={<ActivitySquare />} 
              name="Monitoring" 
              desc="Azure Monitor + Application Insights"
              link="https://learn.microsoft.com/en-us/azure/azure-monitor/overview"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg flex items-center gap-2">
                AWS Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <strong className="text-foreground">Ingress:</strong> Amazon API Gateway
                <a href="https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Compute:</strong> AWS Lambda / ECS Fargate
                <a href="https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Queue:</strong> Amazon SQS Standard. At-least-once delivery and best-effort ordering require application idempotency.
                <a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">State:</strong> DynamoDB / RDS (Transactional Outbox)
                <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Identity:</strong> AWS IAM + Cognito
                <a href="https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Monitoring:</strong> CloudWatch + X-Ray
                <a href="https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg flex items-center gap-2">
                Google Cloud Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <strong className="text-foreground">Ingress:</strong> API Gateway / Cloud Load Balancing
                <a href="https://cloud.google.com/api-gateway/docs" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Compute:</strong> Cloud Run
                <a href="https://cloud.google.com/run/docs" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Queue:</strong> Cloud Pub/Sub. Exactly-once delivery is only supported for pull subscriptions under specific regional conditions. If using Cloud Run push subscriptions, delivery remains at-least-once.
                <a href="https://cloud.google.com/pubsub/docs/exactly-once-delivery" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">State:</strong> Cloud SQL / Firestore
                <a href="https://cloud.google.com/sql/docs" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Identity:</strong> Cloud IAM
                <a href="https://cloud.google.com/iam/docs" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
              <p>
                <strong className="text-foreground">Monitoring:</strong> Cloud Monitoring + Trace
                <a href="https://cloud.google.com/monitoring/docs" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1">Docs <ExternalLink className="h-3 w-3" /></a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ResponsibilityRow({ icon, name, desc, link }: { icon: React.ReactNode, name: string, desc: string, link?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground [&>svg]:h-5 [&>svg]:w-5">{icon}</div>
      <div>
        <p className="font-medium text-foreground">{name}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
        {link && (
          <a href={link} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
            Official Docs <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

type ExerciseChoice = { id: string; text: string; isCorrect: boolean; feedback: string };
type Exercise = { id: string; title: string; scenario: string; choices: ExerciseChoice[] };

const EXERCISES: Exercise[] = [
  {
    id: "ex1",
    title: "1. Duplicate Delivery & Lost Acknowledgement",
    scenario: "A synthetic referral is stored by the downstream API, but its HTTP acknowledgement is lost. The worker cannot complete the Azure Service Bus message; its PeekLock lock duration expires, allowing redelivery. Which design best prevents duplicate business effects, including a later resubmission with a different MessageId?",
    choices: [
      { id: "a", text: "Rely on exactly-once delivery from the queue.", isCorrect: false, feedback: "Incorrect. PeekLock processing can redeliver messages when a lock expires or completion fails. Broker delivery alone cannot guarantee exactly-once downstream effects." },
      { id: "b", text: "Deduplicate only by MessageId, even when later submissions use a different MessageId.", isCorrect: false, feedback: "Not sufficient for this scenario. MessageId is application-controlled. Persistently deduplicating a stable MessageId can handle redelivery, and configured Service Bus duplicate detection suppresses repeated sends with that ID within its detection window. Neither catches the same business operation submitted with a different ID." },
      { id: "c", text: "Use a stable business idempotency key enforced atomically with the downstream write.", isCorrect: true, feedback: "Correct. The downstream service must enforce the key with the business effect, or provide an equivalent idempotent API. A separate local check before an HTTP call is not enough after a lost acknowledgement; reconcile ambiguous outcomes before retrying when the partner cannot enforce idempotency." }
    ]
  },
  {
    id: "ex2",
    title: "2. Unavailable Downstream Service",
    scenario: "The partner clinical API enters an unannounced maintenance window and begins rejecting all calls with HTTP 503 Service Unavailable.",
    choices: [
      { id: "a", text: "Drop the message and log an error to clear the queue.", isCorrect: false, feedback: "Incorrect. Silently dropping the message results in lost patient referrals. Operators would never know." },
      { id: "b", text: "Return an error. Let the queue retry up to max attempts, then move it to a Dead Letter Queue (DLQ).", isCorrect: true, feedback: "Correct. The DLQ Redrive pattern safely parks failed messages so operators can manually review and replay them once the outage resolves." },
      { id: "c", text: "Block the queue consumer entirely in a loop until the API returns 200 OK.", isCorrect: false, feedback: "Incorrect. Head-of-line blocking prevents healthy traffic from being processed and may exhaust compute resources." }
    ]
  },
  {
    id: "ex3",
    title: "3. Least-Privilege Access",
    scenario: "The proposed compute worker reads from the message queue and writes to the state database.",
    choices: [
      { id: "a", text: "Assign tenant-wide administrator access since it is an internal service.", isCorrect: false, feedback: "Incorrect. This violates the principle of least privilege. If the service is compromised, the attacker gains broad control of the cloud environment." },
      { id: "b", text: "Embed long-lived cloud access keys directly in the worker's environment variables.", isCorrect: false, feedback: "Incorrect. Static credentials can leak and require manual rotation. Use a managed identity with short-lived credentials." },
      { id: "c", text: "Assign a managed identity with strictly scoped queue-receive and database-write permissions.", isCorrect: true, feedback: "Correct. Minimal, granular permissions limit the blast radius if the service is compromised." }
    ]
  }
];

function Exercises() {
  return (
    <div className="space-y-8">
      <div className="mb-4">
        <h3 className="text-xl font-semibold">Guided Decisions</h3>
        <p className="text-muted-foreground text-sm mt-1">
          Apply the architecture concepts to practical scenarios. You can retry each question to see all feedback.
        </p>
      </div>
      {EXERCISES.map((ex) => (
        <ExerciseBlock key={ex.id} exercise={ex} />
      ))}
    </div>
  );
}

function ExerciseBlock({ exercise }: { exercise: Exercise }) {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedChoice = exercise.choices.find(c => c.id === selected);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{exercise.title}</CardTitle>
        <CardDescription className="text-base text-foreground mt-2">{exercise.scenario}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {exercise.choices.map((choice) => {
          const isSelected = selected === choice.id;
          const isCorrectAndSelected = isSelected && choice.isCorrect;
          const isWrongAndSelected = isSelected && !choice.isCorrect;

          return (
            <Button
              key={choice.id}
              variant="outline"
              className={cn(
                "w-full justify-start h-auto py-3 px-4 text-left font-normal whitespace-normal",
                isCorrectAndSelected && "border-green-500 bg-green-500/10 hover:bg-green-500/20",
                isWrongAndSelected && "border-red-500 bg-red-500/10 hover:bg-red-500/20",
                isSelected && !choice.isCorrect && "opacity-80"
              )}
              onClick={() => setSelected(choice.id)}
            >
              <div className="flex gap-3">
                <div className="mt-0.5">
                  {isCorrectAndSelected ? <CheckCircle2 className="h-5 w-5 text-green-500" /> :
                   isWrongAndSelected ? <XCircle className="h-5 w-5 text-red-500" /> :
                   <div className="h-5 w-5 rounded-full border border-primary/30" />}
                </div>
                <span>{choice.text}</span>
              </div>
            </Button>
          )
        })}

        {selectedChoice && (
          <Alert className={cn(
            "mt-4",
            selectedChoice.isCorrect ? "bg-green-500/10 border-green-500/50" : "bg-red-500/10 border-red-500/50"
          )}>
            <AlertTitle>{selectedChoice.isCorrect ? "Correct" : "Not quite"}</AlertTitle>
            <AlertDescription>{selectedChoice.feedback}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function DeploymentChecklist({ record, updateRecord }: { record: any, updateRecord: any }) {
  const toggleCheck = (id: string) => {
    updateRecord({ checklist: { [id]: !record.checklist?.[id] } });
  };

  const steps = [
    { id: "c1", label: "Self-Reported", title: "Prerequisites", desc: "Landing zone, networking, and identity provider integrations are approved." },
    { id: "c2", label: "Self-Reported", title: "Synthetic Inputs", desc: "Verified that NO real patient data or production credentials exist in the lab." },
    { id: "c3", label: "Externally Configured", title: "Permissions", desc: "Least-privilege managed-identity permissions are scoped to approved resources." },
    { id: "c4", label: "Externally Configured", title: "Budgets", desc: "Budget alerts and a cost owner are defined for the proposed environment; no hard caps are assumed." },
    { id: "c5", label: "Self-Reported", title: "Validation Evidence", desc: "Load tests and failure drill (DLQ redrive) documented matching ADR." },
    { id: "c6", label: "Self-Reported", title: "Teardown Plan", desc: "Temporary-environment expiry and a resource-removal owner are identified." },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Practical Deployment Checklist</CardTitle>
        <CardDescription>Use these as governance prompts before taking architecture from simulation toward production. A checked item is a self-report only; this lab does not provision or validate cloud resources.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {steps.map((step) => (
          <div key={step.id} className="flex items-start space-x-3 p-3 border rounded-md bg-card">
            <Checkbox 
              id={step.id} 
              checked={record.checklist?.[step.id] || false} 
              onCheckedChange={() => toggleCheck(step.id)}
              className="mt-1"
            />
            <div className="grid gap-1.5 leading-none">
              <label 
                htmlFor={step.id} 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2 cursor-pointer"
              >
                {step.title}
                <Badge variant="secondary" className="text-[10px] h-5">{step.label}</Badge>
              </label>
              <p className="text-sm text-muted-foreground leading-snug">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function LearningRecordView({ 
  record, 
  updateRecord, 
  exportRecord,
  saveStatus,
  retrySave,
  hasLoadError
}: { 
  record: any, 
  updateRecord: any, 
  exportRecord: any,
  saveStatus: string,
  retrySave: () => void,
  hasLoadError: boolean
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-4">
        <div className="space-y-1.5">
          <CardTitle>Learning Record</CardTitle>
          <CardDescription>Your editable, browser-local notes and decisions. Not shared externally.</CardDescription>
        </div>
        <Button onClick={exportRecord} variant="outline" size="sm" className="gap-2 shrink-0 ml-4">
          <Download className="h-4 w-4" /> Export JSON
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="decisions" className="text-base font-semibold">Key Decisions Made</Label>
          <Textarea 
            id="decisions"
              placeholder="e.g., We chose Azure Service Bus as an illustrative target for decoupled retry handling..."
            className="min-h-[100px] resize-y"
            value={record.decisions}
            onChange={(e) => updateRecord({ decisions: e.target.value })}
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="tests" className="text-base font-semibold">What was tested?</Label>
          <Textarea 
            id="tests"
            placeholder="e.g., Verified idempotency keys block duplicate submissions..."
            className="min-h-[100px] resize-y"
            value={record.tests}
            onChange={(e) => updateRecord({ tests: e.target.value })}
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="questions" className="text-base font-semibold">Remaining Questions & Risks</Label>
          <Textarea 
            id="questions"
            placeholder="e.g., Need to confirm Azure Service Bus tier limits for our volume..."
            className="min-h-[100px] resize-y"
            value={record.questions}
            onChange={(e) => updateRecord({ questions: e.target.value })}
          />
        </div>
      </CardContent>
      <CardFooter className="bg-muted/50 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm">
        <span className="text-muted-foreground">
          Saves automatically to browser local storage.
        </span>
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && <span className="text-primary animate-pulse flex items-center gap-1"><RefreshCw className="h-3 w-3 animate-spin" /> Saving...</span>}
          {saveStatus === 'saved' && <span className="text-green-600 dark:text-green-500 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Saved locally</span>}
          {saveStatus === 'in-memory-only' && (
            <span className="text-amber-600 dark:text-amber-500 flex items-center gap-1 font-medium">
              <AlertTriangle className="h-4 w-4" /> In-memory only (Quota full?)
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="text-red-600 dark:text-red-500 flex items-center gap-1 font-medium">
              <XCircle className="h-4 w-4" /> Save failed
            </span>
          )}
          {(saveStatus === 'in-memory-only' || saveStatus === 'error') && !hasLoadError && (
            <Button size="sm" variant="outline" className="h-7 text-xs ml-2" onClick={retrySave}>
              Retry Save
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
