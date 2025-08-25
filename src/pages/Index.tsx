import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { GitCompareArrows, Sparkles, FileText } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ComparisonResults from '../components/ComparisonResults';
import { parseFile, type ParsedFile } from '../utils/fileParser';
import { geminiService, type ComparisonResult } from '../services/geminiService';

const Index = () => {
  const [file1, setFile1] = useState<File>();
  const [file2, setFile2] = useState<File>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult>();
  const { toast } = useToast();

  const handleFileSelect = (file: File, slot: 1 | 2) => {
    if (slot === 1) {
      setFile1(file);
    } else {
      setFile2(file);
    }
    
    // Clear previous results when new files are selected
    if (comparisonResult) {
      setComparisonResult(undefined);
    }
    
    toast({
      title: "File uploaded",
      description: `${file.name} uploaded successfully`,
    });
  };

  const handleRemoveFile = (slot: 1 | 2) => {
    if (slot === 1) {
      setFile1(undefined);
    } else {
      setFile2(undefined);
    }
    
    if (comparisonResult) {
      setComparisonResult(undefined);
    }
  };

  const handleCompareFiles = async () => {
    if (!file1 || !file2) {
      toast({
        title: "Missing files",
        description: "Please upload both files before comparing",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      // Parse both files
      const parsedFile1: ParsedFile = await parseFile(file1);
      const parsedFile2: ParsedFile = await parseFile(file2);
      
      // Compare using Gemini AI
      const result = await geminiService.compareFiles(parsedFile1, parsedFile2);
      setComparisonResult(result);
      
      toast({
        title: "Analysis complete",
        description: result.hasDifferences 
          ? `Found ${result.differences.length} difference(s)` 
          : "Files are identical",
      });
      
    } catch (error) {
      console.error('Comparison error:', error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b shadow-soft">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <GitCompareArrows className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">File Analyzer</h1>
              <p className="text-sm text-muted-foreground">
                AI-powered file comparison tool for PDF and Excel documents
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Upload Section */}
        <Card className="shadow-elegant">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-xl">
              <FileText className="w-5 h-5" />
              Upload Files to Compare
            </CardTitle>
            <p className="text-muted-foreground">
              Upload two files (PDF, Excel, or CSV) to analyze differences using AI
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <FileUpload
              onFileSelect={handleFileSelect}
              file1={file1}
              file2={file2}
              onRemoveFile={handleRemoveFile}
              isAnalyzing={isAnalyzing}
            />
            
            <Separator />
            
            <div className="flex justify-center">
              <Button
                onClick={handleCompareFiles}
                disabled={!file1 || !file2 || isAnalyzing}
                size="lg"
                className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {isAnalyzing ? 'Analyzing...' : 'Compare Files with AI'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        {(isAnalyzing || comparisonResult) && (
          <ComparisonResults
            result={comparisonResult}
            isAnalyzing={isAnalyzing}
            file1Name={file1?.name}
            file2Name={file2?.name}
          />
        )}
      </main>
    </div>
  );
};

export default Index;
