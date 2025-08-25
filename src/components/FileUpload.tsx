import React from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface FileUploadProps {
  onFileSelect: (file: File, slot: 1 | 2) => void;
  file1?: File;
  file2?: File;
  onRemoveFile: (slot: 1 | 2) => void;
  isAnalyzing?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileSelect, 
  file1, 
  file2, 
  onRemoveFile,
  isAnalyzing 
}) => {
  const createDropzone = (slot: 1 | 2, currentFile?: File) => {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop: (acceptedFiles) => {
        if (acceptedFiles[0]) {
          onFileSelect(acceptedFiles[0], slot);
        }
      },
      accept: {
        'application/pdf': ['.pdf'],
        'application/vnd.ms-excel': ['.xls'],
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        'text/csv': ['.csv']
      },
      maxFiles: 1,
      disabled: isAnalyzing
    });

    return (
      <Card className="relative">
        <div
          {...getRootProps()}
          className={`
            p-8 border-2 border-dashed rounded-lg transition-all duration-300 cursor-pointer
            ${isDragActive 
              ? 'border-primary bg-primary/5 shadow-glow' 
              : currentFile 
                ? 'border-accent bg-accent/5' 
                : 'border-muted hover:border-primary hover:bg-primary/5'
            }
            ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {currentFile ? (
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gradient-success rounded-full">
                <File className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{currentFile.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {(currentFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFile(slot);
                }}
                disabled={isAnalyzing}
                className="hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="w-4 h-4 mr-2" />
                Remove
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gradient-primary rounded-full">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">
                Upload File {slot}
              </h3>
              <p className="text-sm text-muted-foreground mb-2">
                {isDragActive ? 'Drop your file here' : 'Drag & drop or click to select'}
              </p>
              <p className="text-xs text-muted-foreground">
                Supports PDF, Excel (.xlsx, .xls), and CSV files
              </p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {createDropzone(1, file1)}
      {createDropzone(2, file2)}
    </div>
  );
};

export default FileUpload;