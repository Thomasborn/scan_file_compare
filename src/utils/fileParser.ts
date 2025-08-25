import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';

export interface ParsedFile {
  name: string;
  type: 'pdf' | 'excel';
  content: string;
  rawData?: any;
}

export const parseExcelFile = async (file: File): Promise<ParsedFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        let allContent = '';
        workbook.SheetNames.forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          allContent += `Sheet: ${sheetName}\n`;
          jsonData.forEach((row: any) => {
            if (Array.isArray(row) && row.length > 0) {
              allContent += row.join('\t') + '\n';
            }
          });
          allContent += '\n';
        });
        
        resolve({
          name: file.name,
          type: 'excel',
          content: allContent.trim(),
          rawData: workbook
        });
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
};

export const parsePdfFile = async (file: File): Promise<ParsedFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        
        // Set worker source for pdfjs-dist
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js`;
        
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        // Extract text from each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          
          fullText += `Page ${pageNum}:\n${pageText}\n\n`;
        }
        
        resolve({
          name: file.name,
          type: 'pdf',
          content: fullText.trim(),
          rawData: { numPages: pdf.numPages }
        });
      } catch (error) {
        reject(new Error(`Failed to parse PDF file: ${error}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const parseFile = async (file: File): Promise<ParsedFile> => {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  
  if (fileExtension === 'pdf') {
    return parsePdfFile(file);
  } else if (['xlsx', 'xls', 'csv'].includes(fileExtension || '')) {
    return parseExcelFile(file);
  } else {
    throw new Error(`Unsupported file type: ${fileExtension}`);
  }
};