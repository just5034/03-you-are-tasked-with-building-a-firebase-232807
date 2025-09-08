"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Medication } from "@/lib/types";
import { getDosageAdvice } from "@/app/actions";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, PlusCircle, XCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Medication name is required."),
  dosage: z.string().min(1, "Dosage is required."),
  frequency: z.string().min(1, "Frequency is required."),
  times: z
    .array(
      z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)")
    )
    .min(1, "At least one time is required."),
  userLifestyle: z.string().optional(),
});

type MedicationFormValues = z.infer<typeof formSchema>;

type MedicationFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Medication) => void;
  medication: Medication | null;
};

export default function MedicationForm({
  isOpen,
  onClose,
  onSave,
  medication,
}: MedicationFormProps) {
  const { toast } = useToast();
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    suggestedTimings: string;
    disclaimer: string;
  } | null>(null);

  const form = useForm<MedicationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      name: "",
      dosage: "",
      frequency: "",
      times: ["09:00"],
      userLifestyle: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "times",
  });

  useEffect(() => {
    if (isOpen) {
      const defaultValues = medication
        ? {
            ...medication,
            times: medication.times.length > 0 ? medication.times : [""],
          }
        : {
            id: "",
            name: "",
            dosage: "",
            frequency: "",
            times: ["09:00"],
            userLifestyle: "",
          };
      form.reset(defaultValues);
      setAiSuggestion(null);
    }
  }, [medication, form, isOpen]);

  const onSubmit = (data: MedicationFormValues) => {
    onSave(data as Medication);
    toast({
      title: "Medication Saved",
      description: `${data.name} has been saved successfully.`,
      className: "bg-accent text-accent-foreground",
    });
  };

  const handleGetAdvice = async () => {
    const { name, dosage, frequency, userLifestyle } = form.getValues();
    if (!name || !dosage || !frequency) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description:
          "Please fill in Medication Name, Dosage, and Frequency to get AI advice.",
      });
      return;
    }

    setAiLoading(true);
    setAiSuggestion(null);
    const result = await getDosageAdvice({
      medicationName: name,
      dosage,
      frequency,
      userLifestyle,
    });
    setAiLoading(false);

    if (result.success && result.data) {
      setAiSuggestion(result.data);
    } else {
      toast({
        variant: "destructive",
        title: "AI Advisor Error",
        description: result.error,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {medication ? "Edit Medication" : "Add New Medication"}
          </DialogTitle>
          <DialogDescription>
            Fill in the details below. Click "Save" when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Medication Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Lisinopril" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="dosage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dosage</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 10mg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequency</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Once daily" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div>
                <FormLabel>Reminder Times</FormLabel>
                <div className="mt-2 space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-start gap-2">
                      <FormField
                        control={form.control}
                        name={`times.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-grow">
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="mt-1 text-muted-foreground hover:text-destructive"
                          onClick={() => remove(index)}
                        >
                          <XCircle className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append("")}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Time
                  </Button>
                </div>
              </div>

              <div className="space-y-3 rounded-lg border bg-card/50 p-4">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Sparkles className="h-5 w-5 text-primary" /> AI Dosage
                  Advisor
                </h3>
                <p className="text-sm text-muted-foreground">
                  Get AI-powered suggestions for optimal medication timing.
                </p>
                <FormField
                  control={form.control}
                  name="userLifestyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Lifestyle (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., I work 9-5, sleep around 11 PM, and wake up at 7 AM."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleGetAdvice}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  {aiLoading ? "Getting Advice..." : "Get AI Advice"}
                </Button>
                {aiSuggestion && (
                  <Alert className="mt-4 border-accent-foreground/20 bg-accent/50">
                    <Sparkles className="h-4 w-4" />
                    <AlertTitle>AI Suggestion</AlertTitle>
                    <AlertDescription>
                      <p className="font-semibold">
                        {aiSuggestion.suggestedTimings}
                      </p>
                      <p className="mt-2 text-xs">{aiSuggestion.disclaimer}</p>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">Save Medication</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
