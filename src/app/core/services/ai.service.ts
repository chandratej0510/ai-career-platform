import { Injectable } from '@angular/core';

export interface MatchResponse {
  match_percentage: number;
  overlapping_skills: string[];
  missing_skills: string[];
  detected_role: string;
  role_confidence: string;
  insights: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private readonly API_URL = 'https://chandratej1947-ai-career-backend.hf.space/api';

  async analyzeMatch(resumeFile: File, jobDescription: string): Promise<MatchResponse> {
    try {
      const formData = new FormData();
      formData.append('resume_file', resumeFile);
      formData.append('job_description', jobDescription);

      const response = await fetch(`${this.API_URL}/match`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'API Error');
      }
      return await response.json();
    } catch (error: any) {
      console.error('Python AI Backend Error:', error);
      throw error;
    }
  }
}
