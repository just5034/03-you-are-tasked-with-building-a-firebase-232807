import type { Medication } from "@/lib/types";
import MedicationCard from "./medication-card";
import { Pill } from "lucide-react";

type MedicationListProps = {
  medications: Medication[];
  onEdit: (medication: Medication) => void;
  onDelete: (id: string) => void;
};

export default function MedicationList({
  medications,
  onEdit,
  onDelete,
}: MedicationListProps) {
  if (medications.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
        <div className="rounded-full bg-primary/10 p-4">
          <Pill className="h-12 w-12 text-primary" />
        </div>
        <h2 className="mt-6 text-xl font-semibold">No Medications Yet</h2>
        <p className="mt-2 text-muted-foreground">
          Click "Add Medication" to get started.
        </p>
      </div>
    );
  }

  const sortedMedications = [...medications].sort((a, b) => {
    const timeA = a.times[0] || "23:59";
    const timeB = b.times[0] || "23:59";
    return timeA.localeCompare(timeB);
  });

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sortedMedications.map((med) => (
        <MedicationCard
          key={med.id}
          medication={med}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
