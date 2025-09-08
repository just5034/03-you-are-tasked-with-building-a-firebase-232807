"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import useLocalStorage from "@/hooks/use-local-storage";
import type { Medication } from "@/lib/types";
import { Button } from "@/components/ui/button";
import MedicationList from "@/components/medication-list";
import MedicationForm from "@/components/medication-form";

export default function Home() {
  const [medications, setMedications] = useLocalStorage<Medication[]>(
    "medications",
    []
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(
    null
  );

  const handleSaveMedication = (medication: Medication) => {
    if (editingMedication) {
      setMedications((meds) =>
        meds.map((m) => (m.id === medication.id ? medication : m))
      );
    } else {
      setMedications((meds) => [
        ...meds,
        { ...medication, id: new Date().toISOString() },
      ]);
    }
    closeForm();
  };

  const handleDeleteMedication = (id: string) => {
    setMedications((meds) => meds.filter((m) => m.id !== id));
  };

  const openFormForEdit = (medication: Medication) => {
    setEditingMedication(medication);
    setIsFormOpen(true);
  };

  const openFormForAdd = () => {
    setEditingMedication(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingMedication(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-20 items-center justify-between p-4">
          <h1 className="font-headline text-3xl font-bold text-primary">
            Pill Partner
          </h1>
          <Button onClick={openFormForAdd} size="lg">
            <Plus className="mr-2 h-5 w-5" /> Add Medication
          </Button>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <MedicationList
          medications={medications}
          onEdit={openFormForEdit}
          onDelete={handleDeleteMedication}
        />
        <MedicationForm
          isOpen={isFormOpen}
          onClose={closeForm}
          onSave={handleSaveMedication}
          medication={editingMedication}
        />
      </main>
      <footer className="container mx-auto p-4 text-center text-sm text-muted-foreground">
        <p>All data is stored locally on your device for your privacy.</p>
      </footer>
    </div>
  );
}
