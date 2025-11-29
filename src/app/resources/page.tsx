import { ResourcesClientPage } from './resources-client-page';

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Resource Directory</h1>
        <p className="text-muted-foreground">
          Find trusted organizations that can provide support, legal aid, and medical assistance.
        </p>
      </div>
      <ResourcesClientPage />
    </div>
  );
}
