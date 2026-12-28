import { Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-4">
        <Wrench className="mx-auto h-10 w-10 text-amber-400" />
        <h1 className="text-2xl font-bold">Scheduled Maintenance</h1>
        <p className="text-sm opacity-75">
          Sociner is undergoing scheduled upgrades. Super Admins can bypass via <code>/admin</code>.
        </p>
      </div>
    </main>
  );
}
