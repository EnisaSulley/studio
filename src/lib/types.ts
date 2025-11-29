export type Incident = {
  id: string;
  userId: string;
  description: string;
  category: 'emotional' | 'physical' | 'digital' | 'sexual' | 'economic';
  severity: number;
  incidentDate: string; // ISO string
  location?: string;
  personsInvolved?: string;
  evidenceNotes?: string;
  createdAt: number; // Unix timestamp
};

export type SafetyPlan = {
  id?: string;
  userId: string;
  emergencyContacts: { name: string; phone: string }[];
  safePlaces: { name: string; address: string }[];
  digitalSafety: string;
  warningSigns: string;
  escapePlan: string;
  updatedAt: number; // Unix timestamp
};

export type Resource = {
  id: string;
  type: 'legal' | 'medical' | 'psychosocial' | 'hotline';
  name: string;
  country: string;
  city: string;
  phone?: string;
  website?: string;
  details: string;
};
