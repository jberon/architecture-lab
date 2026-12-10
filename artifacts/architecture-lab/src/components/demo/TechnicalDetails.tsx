export function TechnicalDetails() {
  return (
    <div className="space-y-3">
      <p className="text-muted-foreground mb-4">
        Azure is an optional implementation detail beneath the enterprise recommendation. We recommend using approved existing capabilities where appropriate rather than assuming new infrastructure is required. Choosing a product also requires configuring controls; you do not automatically receive security or reliability simply by adopting it.
      </p>
      <p><strong>API Gateway (e.g., Azure API Management):</strong> Front-door receiving API. Requires configuration to validate payload structure and apply rate limits.</p>
      <p><strong>Relational Database (e.g., Azure SQL):</strong> A possible choice for the durable record. Implementing a transactional outbox requires explicit configuration to commit business data and delivery tasks in a single atomic transaction.</p>
      <p><strong>Message Broker (e.g., Azure Service Bus):</strong> A potential waiting queue, if your enterprise doesn't already have an approved broker that supports scheduled delivery and dead-letter queues.</p>
      <p><strong>Compute (e.g., Azure Functions):</strong> Delivery worker. Can be scaled out to process messages from the broker and push them to destination systems.</p>
      <p><strong>Identity & Observability (e.g., Azure Managed Identity & Monitor):</strong> Conditional options to authenticate services without shared secrets and track end-to-end telemetry, provided they are explicitly configured.</p>
      <p className="text-xs border-t border-border pt-3 mt-4 text-muted-foreground">
        <em>Note: This illustrates one proposed set of responsibilities. Source for outbox pattern reference: <a href="https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-out-box-cosmos" target="_blank" rel="noreferrer" className="underline hover:text-foreground">Microsoft Architecture Center: Transactional Outbox Pattern</a>.</em>
      </p>
    </div>
  );
}
