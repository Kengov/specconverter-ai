import React, { useState } from 'react';
import { Ruler, Sparkles, AlertCircle } from 'lucide-react';
import FileUploader from './components/FileUploader';
import SpecTable from './components/SpecTable';
import { ProcessingResult } from './types';
import { processSpecSheet } from './services/gemini';
import { fileToBase64 } from './utils/fileHelpers';

const App: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [data, setData] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setData(null);
    setFileName(file.name);

    try {
      const base64 = await fileToBase64(file);
      const result = await processSpecSheet(base64, file.type);
      setData(result);
    } catch (err) {
      setError("Failed to process the file. Please ensure it is a clear image or PDF of a measurement table and try again.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600 p-4 rounded-2xl shadow-lg shadow-blue-600/20">
              <Ruler className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            SpecConverter AI
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Upload your garment spec sheet (Inches). We'll digitize the table and automatically convert dimensions and <span className="font-semibold text-blue-600">instruction text</span> to Centimeters.
          </p>
        </div>

        {/* Action Area */}
        <div className="max-w-2xl mx-auto">
          <FileUploader onFileSelect={handleFileSelect} isLoading={isProcessing} />
          
          {fileName && !error && !data && isProcessing && (
            <div className="mt-4 text-center text-sm text-slate-500 animate-pulse flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>Analyzing "{fileName}" with Gemini 2.5... Converting text descriptions...</span>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold">Conversion Error</h3>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Results Area */}
        {data && (
          <div className="space-y-6">
            <div className="border-t border-slate-200 pt-10">
              <SpecTable data={data} />
            </div>
            
            <div className="bg-blue-50 rounded-lg p-6 max-w-3xl mx-auto text-sm text-blue-800 border border-blue-100">
              <h4 className="font-semibold flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" />
                AI Conversion Report
              </h4>
              <ul className="list-disc pl-5 space-y-1 opacity-80">
                <li>Extracted <strong>{data.rows.length}</strong> measurement rows.</li>
                <li>Identified sizes: <strong>{data.detectedSizes.join(', ')}</strong>.</li>
                <li>Converted description text (e.g., 5" -> 12.7 cm) in the 'Alt Description' column.</li>
                <li>Converted all grid values from Inches to Centimeters.</li>
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;
