import { useState } from 'react';
import { useSaveUserProfile } from '../hooks/useQueries';
import AppLayout from '../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import type { UserProfile, Stage, Traction } from '../backend';

export default function OnboardingPage() {
  const [name, setName] = useState('');
  const [stage, setStage] = useState<Stage | ''>('');
  const [sector, setSector] = useState('');
  const [age, setAge] = useState('');
  const [traction, setTraction] = useState<Traction | ''>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const saveProfile = useSaveUserProfile();

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!stage) {
      newErrors.stage = 'Please select your startup stage';
    }
    if (!sector.trim()) {
      newErrors.sector = 'Sector is required';
    }
    if (!age || isNaN(Number(age)) || Number(age) < 0) {
      newErrors.age = 'Please enter a valid age in months';
    }
    if (!traction) {
      newErrors.traction = 'Please select your traction level';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateExperienceScore = (
    stageValue: Stage,
    tractionValue: Traction,
    ageValue: number
  ): number => {
    const stageScores: Record<Stage, number> = {
      idea: 10,
      validation: 25,
      build: 40,
      marketFit: 60,
      scaling: 80,
    };

    const tractionScores: Record<Traction, number> = {
      sqrt: 5,
      positive: 15,
      inverse: 25,
      prod: 35,
    };

    const stageScore = stageScores[stageValue] || 0;
    const tractionScore = tractionScores[tractionValue] || 0;
    const ageScore = Math.min(ageValue, 60); // Cap age contribution at 60

    return stageScore + tractionScore + ageScore;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const experienceScore = calculateExperienceScore(
      stage as Stage,
      traction as Traction,
      Number(age)
    );

    const profile: UserProfile = {
      name: name.trim(),
      stage: stage as Stage,
      sector: sector.trim(),
      age: BigInt(age),
      traction: traction as Traction,
      experienceScore: BigInt(experienceScore),
    };

    try {
      await saveProfile.mutateAsync(profile);
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  };

  return (
    <AppLayout>
      <div className="flex min-h-screen items-center justify-center py-12">
        <Card className="w-full max-w-2xl glass-card shadow-warm">
          <CardHeader className="space-y-2">
            <CardTitle className="text-3xl font-bold">Welcome to Bloomr</CardTitle>
            <CardDescription className="text-base">
              Tell us about your startup journey so we can match you with the right founders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {saveProfile.isError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {saveProfile.error?.message || 'Failed to save profile. Please try again.'}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={errors.name ? 'border-destructive' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="stage">Startup Stage</Label>
                <Select value={stage} onValueChange={(value) => setStage(value as Stage)}>
                  <SelectTrigger id="stage" className={errors.stage ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select your current stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="idea">Idea - Exploring concepts</SelectItem>
                    <SelectItem value="validation">Validation - Testing with users</SelectItem>
                    <SelectItem value="build">Build - Developing product</SelectItem>
                    <SelectItem value="marketFit">Market Fit - Growing user base</SelectItem>
                    <SelectItem value="scaling">Scaling - Expanding operations</SelectItem>
                  </SelectContent>
                </Select>
                {errors.stage && (
                  <p className="text-sm text-destructive">{errors.stage}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector">Startup Sector</Label>
                <Input
                  id="sector"
                  placeholder="e.g., FinTech, HealthTech, EdTech"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className={errors.sector ? 'border-destructive' : ''}
                />
                {errors.sector && (
                  <p className="text-sm text-destructive">{errors.sector}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age of Your Idea (months)</Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  placeholder="How many months have you been working on this?"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className={errors.age ? 'border-destructive' : ''}
                />
                {errors.age && (
                  <p className="text-sm text-destructive">{errors.age}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="traction">Current Traction</Label>
                <Select value={traction} onValueChange={(value) => setTraction(value as Traction)}>
                  <SelectTrigger id="traction" className={errors.traction ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select your traction level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sqrt">Early - First users/feedback</SelectItem>
                    <SelectItem value="positive">Growing - Steady user growth</SelectItem>
                    <SelectItem value="inverse">Strong - Significant traction</SelectItem>
                    <SelectItem value="prod">Production - Revenue generating</SelectItem>
                  </SelectContent>
                </Select>
                {errors.traction && (
                  <p className="text-sm text-destructive">{errors.traction}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full shadow-warm"
                size="lg"
                disabled={saveProfile.isPending}
              >
                {saveProfile.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Continue to Matching'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

