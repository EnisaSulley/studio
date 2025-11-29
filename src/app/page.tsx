import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FilePlus2, LifeBuoy, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Welcome to HerShieldHub</h1>
        <p className="text-muted-foreground">Your private, secure space for support and safety.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FilePlus2 className="w-6 h-6 text-primary" />
              Secure Incident Log
            </CardTitle>
            <CardDescription>
              Privately document incidents. Your entries are encrypted and only you can see them.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/journal">Log an Incident</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary" />
              Safety Plan Builder
            </CardTitle>
            <CardDescription>
              Create a personalized safety plan to protect yourself, both online and offline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/safety-plan">My Safety Plan</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="w-6 h-6 text-primary" />
              Resource Directory
            </CardTitle>
            <CardDescription>
              Find local and national support services, including hotlines, legal aid, and counseling.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/resources">Find Help</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-accent/30 border-accent">
        <CardHeader>
          <CardTitle>AI Safety Agent</CardTitle>
          <CardDescription>
            Our AI assistant can provide immediate safety guidance, emotional support, and help with reporting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="secondary">
            <Link href="/ai-agent">Talk to AI Agent</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
