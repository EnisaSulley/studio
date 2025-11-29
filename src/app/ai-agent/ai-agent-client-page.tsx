'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import { generateReport, ReportingAssistanceInput } from '@/ai/flows/ai-reporting-assistance';
import { aiSafetyAgentGuidance, AISafetyAgentGuidanceInput } from '@/ai/flows/ai-safety-agent-guidance';
import { aiRiskAssessment, AIRiskAssessmentInput } from '@/ai/flows/ai-risk-assessment';
import { aiSafetyAgentEmotionalSupport, AiSafetyAgentEmotionalSupportInput } from '@/ai/flows/ai-safety-agent-emotional-support';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

type AiMode = 'guidance' | 'support' | 'reporting' | 'risk';

export function AiAgentClientPage() {
  const [mode, setMode] = useState<AiMode>('guidance');
  const [input, setInput] = useState('');
  const [reportType, setReportType] = useState('police');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!input) {
      toast({ title: "Input required", description: "Please describe your situation.", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult('');
    try {
      let response;
      if (mode === 'guidance') {
        const aiInput: AISafetyAgentGuidanceInput = { userMessage: input };
        response = await aiSafetyAgentGuidance(aiInput);
        setResult(response.safetySteps);
      } else if (mode === 'support') {
        const aiInput: AiSafetyAgentEmotionalSupportInput = { userMessage: input };
        response = await aiSafetyAgentEmotionalSupport(aiInput);
        setResult(response.response);
      } else if (mode === 'risk') {
        const aiInput: AIRiskAssessmentInput = { userMessage: input };
        response = await aiRiskAssessment(aiInput);
        setResult(response.riskAssessment);
      } else if (mode === 'reporting') {
        const aiInput: ReportingAssistanceInput = { incidentDescription: input, reportType };
        response = await generateReport(aiInput);
        setResult(response.reportDraft);
      }
    } catch (error) {
      console.error(`AI generation failed for mode: ${mode}`, error);
      toast({
        title: "Generation Failed",
        description: "The AI could not process your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const tabsConfig = {
    guidance: {
      title: 'Safety Guidance',
      description: 'Get immediate steps to take if you are in danger.',
      placeholder: 'Describe your current situation, e.g., "I am receiving threatening messages online." or "I feel unsafe at home."',
    },
    support: {
      title: 'Emotional Support',
      description: 'Talk through your feelings in a safe, non-judgmental space.',
      placeholder: 'Share what\'s on your mind. e.g., "I feel very scared and alone after what happened."',
    },
    reporting: {
      title: 'Reporting Assistant',
      description: 'Get help drafting a formal report for police, HR, or other channels.',
      placeholder: 'Provide a detailed account of the incident you want to report. Include dates, times, and what happened.',
    },
    risk: {
      title: 'Risk Assessment',
      description: 'Understand potential patterns of escalating behavior.',
      placeholder: 'Describe the behaviors or incidents that are worrying you. e.g., "His comments have become more aggressive over the last month."',
    },
  };

  return (
    <Tabs value={mode} onValueChange={(value) => setMode(value as AiMode)} className="w-full">
      <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
        <TabsTrigger value="guidance">Guidance</TabsTrigger>
        <TabsTrigger value="support">Support</TabsTrigger>
        <TabsTrigger value="reporting">Reporting</TabsTrigger>
        <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
      </TabsList>
      
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{tabsConfig[mode].title}</CardTitle>
          <CardDescription>{tabsConfig[mode].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mode === 'reporting' && (
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger id="reportType">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="police">Police Report</SelectItem>
                  <SelectItem value="hr">HR Complaint</SelectItem>
                  <SelectItem value="school">School Report</SelectItem>
                  <SelectItem value="platform">Platform Message (e.g., social media)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <Textarea
            placeholder={tabsConfig[mode].placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[150px] text-base"
          />
          <Button onClick={handleGenerate} disabled={loading} className="w-full md:w-auto">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Generate Response
          </Button>

          {(loading || result) && (
            <Card className="bg-muted/50">
              <CardHeader className="flex flex-row items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <CardTitle>AI Generated Response</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating your response...
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap font-body text-sm leading-relaxed">{result}</pre>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </Tabs>
  );
}
