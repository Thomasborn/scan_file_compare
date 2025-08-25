import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_CONFIG } from '../config/gemini';
import type { ParsedFile } from '../utils/fileParser';

export interface ComparisonResult {
  hasDifferences: boolean;
  differences: string[];
  summary: string;
  detailedAnalysis: string;
}

class GeminiService {
  private genAI: GoogleGenerativeAI;
  
  constructor() {
    this.genAI = new GoogleGenerativeAI(GEMINI_CONFIG.apiKey);
  }

  async compareFiles(file1: ParsedFile, file2: ParsedFile): Promise<ComparisonResult> {
    try {
      const model = this.genAI.getGenerativeModel({ 
        model: GEMINI_CONFIG.model,
        generationConfig: GEMINI_CONFIG.generationConfig
      });

      const prompt = `
You are a professional file comparison analyst. Please analyze and compare these two files thoroughly.

FILE 1: ${file1.name}
Type: ${file1.type}
Content:
${file1.content}

FILE 2: ${file2.name}  
Type: ${file2.type}
Content:
${file2.content}

Please provide a detailed comparison and identify ALL differences between these files. 

For your response, please structure it as a JSON object with the following format:
{
  "hasDifferences": boolean,
  "differences": ["array of specific differences found"],
  "summary": "brief summary of findings",
  "detailedAnalysis": "comprehensive analysis of all changes, additions, deletions, and modifications"
}

Be very thorough and precise in identifying differences including:
- Changed values or data
- Missing or added rows/entries
- Modified text or numbers
- Structural differences
- Any other variations

If no differences are found, clearly state that the files are identical.
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON response
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            hasDifferences: parsed.hasDifferences || false,
            differences: parsed.differences || [],
            summary: parsed.summary || 'Analysis completed',
            detailedAnalysis: parsed.detailedAnalysis || text
          };
        }
      } catch (parseError) {
        // If JSON parsing fails, create a structured response from the text
        const hasDifferences = text.toLowerCase().includes('difference') || 
                             text.toLowerCase().includes('changed') ||
                             text.toLowerCase().includes('modified');
        
        return {
          hasDifferences,
          differences: hasDifferences ? ['Differences detected - see detailed analysis'] : [],
          summary: hasDifferences ? 'Differences found between files' : 'No differences found',
          detailedAnalysis: text
        };
      }
      
      // Fallback response
      return {
        hasDifferences: false,
        differences: [],
        summary: 'Analysis completed',
        detailedAnalysis: text
      };
      
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error(`Failed to analyze files: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const geminiService = new GeminiService();