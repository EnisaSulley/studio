import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { SafetyPlan } from '@/lib/types';
import { SafetyPlanClientPage } from './safety-plan-client-page';

export default async function SafetyPlanPage() {
  // As with the journal, the client will handle data fetching using the authenticated user.
  // This server component sets up the page structure.
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">My Safety Plan</h1>
        <p className="text-muted-foreground">
          Create a personalized plan to enhance your safety. This plan is private and only visible to you.
        </p>
      </div>
      <SafetyPlanClientPage />
    </div>
  );
}
