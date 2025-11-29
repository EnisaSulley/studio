import { SettingsClientPage } from "./settings-client-page";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Settings</h1>
        <p className="text-muted-foreground">Manage your account and privacy settings.</p>
      </div>
      <SettingsClientPage />
    </div>
  );
}
