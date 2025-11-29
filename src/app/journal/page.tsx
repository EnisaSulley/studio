import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { Incident } from '@/lib/types';
import { JournalClientPage } from './journal-client-page';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileWarning } from 'lucide-react';

async function getIncidents(userId: string): Promise<Incident[]> {
  const incidentsCol = collection(db, 'incidents');
  const q = query(
    incidentsCol, 
    where('userId', '==', userId), 
    orderBy('incidentDate', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Incident));
}

export default async function JournalPage() {
  // This is a server component, but auth state is needed.
  // In a real app, you'd handle auth state more robustly, maybe with NextAuth.js or server-side session management.
  // For this prototype, we assume we can get the current user, but this direct usage won't work on the server.
  // We'll pass the fetch logic to the client component, which can access the user from the AuthProvider.
  // This illustrates the structure. The client will handle the actual data fetching.
  
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Secure Incident Journal</h1>
        <p className="text-muted-foreground">A private, encrypted space to document your experiences.</p>
      </div>
      <Card className="bg-destructive/10 border-destructive">
        <CardHeader className="flex flex-row items-start gap-4">
          <FileWarning className="w-8 h-8 mt-1 text-destructive" />
          <div>
            <CardTitle>Your Privacy is Paramount</CardTitle>
            <CardDescription className="text-destructive/80">
              For your security, all incident descriptions are encrypted on your device. We cannot recover them if you lose your device or clear your browser data. Always ensure you have a backup of your important information.
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
      <JournalClientPage />
    </div>
  );
}
