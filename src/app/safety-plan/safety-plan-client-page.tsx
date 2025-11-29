'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/providers/auth-provider';
import type { SafetyPlan } from '@/lib/types';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Loader2, Save, PlusCircle, Trash2, HeartHandshake, MapPin, KeyRound, Siren, CornerDownRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  phone: z.string().min(1, 'Phone number is required.'),
});

const placeSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  address: z.string().min(1, 'Address is required.'),
});

const safetyPlanSchema = z.object({
  emergencyContacts: z.array(contactSchema),
  safePlaces: z.array(placeSchema),
  digitalSafety: z.string().min(1, 'Please add at least one digital safety practice.'),
  warningSigns: z.string().min(1, 'Please describe at least one warning sign.'),
  escapePlan: z.string().min(1, 'Please outline your escape plan.'),
});

type SafetyPlanFormData = z.infer<typeof safetyPlanSchema>;

export function SafetyPlanClientPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  const { control, handleSubmit, register, reset } = useForm<SafetyPlanFormData>({
    resolver: zodResolver(safetyPlanSchema),
    defaultValues: {
      emergencyContacts: [{ name: '', phone: '' }],
      safePlaces: [{ name: '', address: '' }],
      digitalSafety: 'Regularly change passwords for important accounts.\nReview privacy settings on social media.\nUse two-factor authentication (2FA).',
      warningSigns: 'Increased irritability or anger.\nAttempts to control my social interactions.\nMonitoring my phone or online activity.',
      escapePlan: 'If I feel unsafe, I will go to [Safe Place].\nI have a bag with essentials ready.\nI will contact [Emergency Contact].',
    },
  });

  const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({
    control,
    name: 'emergencyContacts',
  });

  const { fields: placeFields, append: appendPlace, remove: removePlace } = useFieldArray({
    control,
    name: 'safePlaces',
  });
  
  useEffect(() => {
    const fetchPlan = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const planRef = doc(db, 'safetyPlans', user.uid);
        const docSnap = await getDoc(planRef);
        if (docSnap.exists()) {
          reset(docSnap.data() as SafetyPlanFormData);
        }
      } catch (error) {
        console.error("Failed to fetch safety plan:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [user, reset]);

  const onSubmit = async (data: SafetyPlanFormData) => {
    if (!user) return;
    setLoading(true);
    try {
      const planRef = doc(db, 'safetyPlans', user.uid);
      await setDoc(planRef, {
        ...data,
        userId: user.uid,
        updatedAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'Your safety plan has been saved.' });
    } catch (error) {
      console.error('Failed to save safety plan:', error);
      toast({ title: 'Error', description: 'Could not save your safety plan.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return <div className="flex justify-center items-center py-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3', 'item-4', 'item-5']} className="w-full">
            
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-lg font-semibold"><HeartHandshake className="mr-2 text-primary"/>Emergency Contacts</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                {contactFields.map((field, index) => (
                  <div key={field.id} className="flex items-end gap-2 p-4 bg-muted/50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                      <div>
                        <Label>Name</Label>
                        <Input {...register(`emergencyContacts.${index}.name`)} placeholder="e.g., Jane Doe" />
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <Input {...register(`emergencyContacts.${index}.phone`)} placeholder="e.g., 555-123-4567" />
                      </div>
                    </div>
                    <Button type="button" variant="destructive" size="icon" onClick={() => removeContact(index)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => appendContact({ name: '', phone: '' })}><PlusCircle className="mr-2 w-4 h-4" />Add Contact</Button>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-lg font-semibold"><MapPin className="mr-2 text-primary"/>Safe Places</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                {placeFields.map((field, index) => (
                  <div key={field.id} className="flex items-end gap-2 p-4 bg-muted/50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                      <div>
                        <Label>Place Name</Label>
                        <Input {...register(`safePlaces.${index}.name`)} placeholder="e.g., Friend's House, Local Shelter" />
                      </div>
                      <div>
                        <Label>Address or Description</Label>
                        <Input {...register(`safePlaces.${index}.address`)} placeholder="e.g., 123 Main St, Anytown" />
                      </div>
                    </div>
                    <Button type="button" variant="destructive" size="icon" onClick={() => removePlace(index)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => appendPlace({ name: '', address: '' })}><PlusCircle className="mr-2 w-4 h-4" />Add Place</Button>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-lg font-semibold"><KeyRound className="mr-2 text-primary"/>Digital Safety Practices</AccordionTrigger>
              <AccordionContent className="pt-4">
                <Textarea {...register('digitalSafety')} rows={5} placeholder="List steps to secure your digital life..."/>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger className="text-lg font-semibold"><Siren className="mr-2 text-primary"/>Warning Signs</AccordionTrigger>
              <AccordionContent className="pt-4">
                <Textarea {...register('warningSigns')} rows={5} placeholder="Describe behaviors that indicate a situation is becoming unsafe..."/>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger className="text-lg font-semibold"><CornerDownRight className="mr-2 text-primary"/>Escape Plan</AccordionTrigger>
              <AccordionContent className="pt-4">
                <Textarea {...register('escapePlan')} rows={5} placeholder="Detail your plan for leaving a dangerous situation..."/>
              </AccordionContent>
            </AccordionItem>

          </Accordion>
        </CardContent>
      </Card>
      
      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Plan
        </Button>
      </div>
    </form>
  );
}
