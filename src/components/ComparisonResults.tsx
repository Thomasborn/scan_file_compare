import React from 'react';
import { CheckCircle, AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { ComparisonResult } from '../services/geminiService';

interface ComparisonResultsProps {
  result?: ComparisonResult;
  isAnalyzing: boolean;
  file1Name?: string;
  file2Name?: string;
}

const ComparisonResults: React.FC<ComparisonResultsProps> = ({ 
  result, 
  isAnalyzing, 
  file1Name, 
  file2Name 
}) => {
  if (isAnalyzing) {
    return (
      <Card className="animate-pulse">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <h3 className="text-lg font-semibold mb-2">Analyzing Files...</h3>
          <p className="text-sm text-muted-foreground text-center">
            Our AI is carefully comparing your files to identify any differences
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className={`border-2 ${result.hasDifferences ? 'border-warning bg-gradient-warning/5' : 'border-accent bg-gradient-success/5'}`}>
        <CardHeader>
          <div className="flex items-center gap-3">
            {result.hasDifferences ? (
              <AlertTriangle className="w-8 h-8 text-warning" />
            ) : (
              <CheckCircle className="w-8 h-8 text-accent" />
            )}
            <div>
              <CardTitle className={result.hasDifferences ? 'text-warning' : 'text-accent'}>
                {result.hasDifferences ? 'Differences Found' : 'Files Are Identical'}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Comparison between {file1Name} and {file2Name}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-foreground">{result.summary}</p>
        </CardContent>
      </Card>

      {/* Differences List */}
      {result.hasDifferences && result.differences.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Key Differences ({result.differences.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {result.differences.map((difference, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-warning/10 rounded-lg border border-warning/20">
                  <Badge variant="outline" className="mt-0.5 text-xs">
                    {index + 1}
                  </Badge>
                  <p className="text-sm text-foreground flex-1">{difference}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-foreground bg-muted/30 p-4 rounded-lg border overflow-x-auto">
              {result.detailedAnalysis}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComparisonResults;