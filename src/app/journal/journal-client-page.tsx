'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/providers/auth-provider';
import type { Incident } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Loader2, FilePenLine, Trash2, Calendar, AlertTriangle, Shield, BarChart, ExternalLink } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

// NOTE: In a real app, encryption/decryption would happen here.
// For this prototype, we'll use plaintext.
const encrypt = (text: string) => text;
const decrypt = (text: string) => text;

const incidentSchema = z.object({
  description: z.string().min(10, 'Please provide a detailed description.'),
  category: z.enum(['emotional', 'physical', 'digital', 'sexual', 'economic']),
  severity: z.number().min(1).max(5),
  incidentDate: z.string().min(1, 'Please select a date.'),
  location: z.string().optional(),
  personsInvolved: z.string().optional(),
  evidenceNotes: z.string().optional(),
});

type IncidentFormData = z.infer<typeof incidentSchema>;

export function JournalClientPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null);

  const { control, handleSubmit, register, reset, formState: { errors } } = useForm<IncidentFormData>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      severity: 1,
    }
  });

  const fetchIncidents = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const incidentsCol = collection(db, 'incidents');
      const q = query(incidentsCol, where('userId', '==', user.uid), orderBy('incidentDate', 'desc'));
      const snapshot = await getDocs(q);
      const userIncidents = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          description: decrypt(data.description),
        } as Incident;
      });
      setIncidents(userIncidents);
    } catch (error) {
      console.error("Failed to fetch incidents:", error);
      toast({
        title: "Error",
        description: "Could not fetch your journal entries.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [user]);

  const openEditForm = (incident: Incident) => {
    setEditingIncident(incident);
    reset({
      ...incident,
      incidentDate: new Date(incident.incidentDate).toISOString().split('T')[0],
    });
    setIsFormOpen(true);
  };
  
  const openNewForm = () => {
    setEditingIncident(null);
    reset({
      description: '',
      category: 'physical',
      severity: 1,
      incidentDate: new Date().toISOString().split('T')[0],
      location: '',
      personsInvolved: '',
      evidenceNotes: '',
    });
    setIsFormOpen(true);
  };

  const onSubmit = async (data: IncidentFormData) => {
    if (!user) return;

    const payload = {
      ...data,
      description: encrypt(data.description),
      userId: user.uid,
    };

    try {
      if (editingIncident) {
        const incidentRef = doc(db, 'incidents', editingIncident.id);
        await updateDoc(incidentRef, payload);
        toast({ title: "Success", description: "Incident updated successfully." });
      } else {
        await addDoc(collection(db, 'incidents'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        toast({ title: "Success", description: "Incident logged successfully." });
      }
      setIsFormOpen(false);
      fetchIncidents();
    } catch (error) {
      console.error("Failed to save incident:", error);
      toast({
        title: "Error",
        description: "Could not save your journal entry.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'incidents', id));
      toast({ title: "Success", description: "Incident deleted." });
      fetchIncidents();
    } catch (error) {
      console.error("Failed to delete incident:", error);
      toast({
        title: "Error",
        description: "Could not delete the entry.",
        variant: "destructive",
      });
    }
  };

  const severityMap = {
    1: { label: 'Low', icon: <BarChart className="text-green-500" />, color: 'text-green-500' },
    2: { label: 'Minor', icon: <BarChart className="text-yellow-500" />, color: 'text-yellow-500' },
    3: { label: 'Moderate', icon: <BarChart className="text-orange-500" />, color: 'text-orange-500' },
    4: { label: 'Serious', icon: <BarChart className="text-red-500" />, color: 'text-red-500' },
    5: { label: 'Critical', icon: <AlertTriangle className="text-red-700" />, color: 'text-red-700' },
  };

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={openNewForm}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Log New Incident
        </Button>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : incidents.length === 0 ? (
        <Card className="text-center py-10">
          <CardHeader>
            <CardTitle>Your Journal is Empty</CardTitle>
            <CardDescription>Start by logging an incident. Your privacy is protected.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={openNewForm}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Log Your First Incident
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {incidents.map(incident => (
            <Card key={incident.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="capitalize">{incident.category} Incident</CardTitle>
                    <CardDescription className="flex items-center gap-2 pt-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(incident.incidentDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </CardDescription>
                  </div>
                  <div className={`flex items-center gap-2 font-semibold ${severityMap[incident.severity as keyof typeof severityMap].color}`}>
                    {severityMap[incident.severity as keyof typeof severityMap].icon}
                    {severityMap[incident.severity as keyof typeof severityMap].label}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-3 text-muted-foreground">{incident.description}</p>
              </CardContent>
              <CardFooter className="bg-muted/50 p-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => openEditForm(incident)}>
                  <FilePenLine className="mr-2 h-4 w-4" /> View/Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this journal entry.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(incident.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingIncident ? 'Edit Incident' : 'Log New Incident'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-1 pr-4">
            <div>
              <Label htmlFor="incidentDate">Date of Incident</Label>
              <Input id="incidentDate" type="date" {...register('incidentDate')} />
              {errors.incidentDate && <p className="text-destructive text-sm mt-1">{errors.incidentDate.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="emotional">Emotional</SelectItem>
                          <SelectItem value="physical">Physical</SelectItem>
                          <SelectItem value="digital">Digital</SelectItem>
                          <SelectItem value="sexual">Sexual</SelectItem>
                          <SelectItem value="economic">Economic</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.category && <p className="text-destructive text-sm mt-1">{errors.category.message}</p>}
                </div>
                <div>
                    <Label htmlFor="severity">Severity (1-5)</Label>
                    <Controller
                        name="severity"
                        control={control}
                        render={({ field }) => (
                        <div className="flex items-center gap-4">
                            <Slider
                            id="severity"
                            min={1} max={5} step={1}
                            defaultValue={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                            />
                            <span className="font-bold text-lg text-primary">{field.value}</span>
                        </div>
                        )}
                    />
                    {errors.severity && <p className="text-destructive text-sm mt-1">{errors.severity.message}</p>}
                </div>
            </div>
            
            <div>
                <Label htmlFor="description">Description of Incident</Label>
                <Textarea id="description" rows={5} {...register('description')} placeholder="Describe what happened. Be as detailed as you feel comfortable."/>
                {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="location">Location (Optional)</Label>
                    <Input id="location" {...register('location')} placeholder="e.g., Home, Online, Workplace"/>
                </div>
                <div>
                    <Label htmlFor="personsInvolved">Persons Involved (Optional)</Label>
                    <Input id="personsInvolved" {...register('personsInvolved')} placeholder="e.g., Partner, Colleague, Stranger" />
                </div>
            </div>

            <div>
              <Label htmlFor="evidenceNotes">Evidence Notes (Optional)</Label>
              <Textarea id="evidenceNotes" rows={3} {...register('evidenceNotes')} placeholder="Notes about any evidence, like screenshots, messages, or recordings. Do not upload files."/>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save Incident</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
