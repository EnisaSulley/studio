import { AiAgentClientPage } from './ai-agent-client-page';

export default function AiAgentPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">AI Safety Agent</h1>
        <p className="text-muted-foreground">
          A trauma-aware AI assistant for guidance, support, and reporting help. All conversations are private.
        </p>
      </div>
      <AiAgentClientPage />
    </div>
  );
}
