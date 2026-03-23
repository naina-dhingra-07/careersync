import React, { useState } from 'react';
import { uploadResume } from '../../utils/api';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && (selectedFile.type === 'application/pdf' || selectedFile.type.includes('word'))) {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please upload a valid PDF or DOCX file.');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setError('');
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await uploadResume(formData);
      if (response && response.data && response.data.analysisResult) {
        setAnalysisResult(response.data.analysisResult);
      } else {
        setError('Analysis completed, but no data was returned.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload and analyze resume.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white shadow-xl rounded-2xl">
      <h2 className="text-2xl font-black text-gray-800 mb-2">Resume ATS Analyzer</h2>
      <p className="text-gray-500 mb-8">Upload your resume to receive AI-powered feedback against standard Applicant Tracking Systems (ATS).</p>

      {/* Upload Zone */}
      <div className="mb-8">
        <label 
          htmlFor="resume-upload" 
          className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-blue-300 rounded-xl bg-blue-50/50 hover:bg-blue-50 cursor-pointer transition-colors"
        >
          <UploadCloud className="w-12 h-12 text-blue-500 mb-4" />
          <span className="text-blue-700 font-semibold text-lg">{file ? file.name : 'Click to Upload Resume'}</span>
          <span className="text-sm text-gray-500 mt-1">Accepts PDF & DOCX (Max 5MB)</span>
          <input 
            type="file" 
            id="resume-upload" 
            className="hidden" 
            accept=".pdf,.docx" 
            onChange={handleFileChange}
          />
        </label>
        
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 border border-red-100">
            <AlertCircle size={18} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <button 
          onClick={handleUpload} 
          disabled={!file || isUploading}
          className="mt-6 w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
        >
          {isUploading ? (
            <>
              <span className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
              Scanning Resume Content...
            </>
          ) : 'Analyze Resume'}
        </button>
      </div>

      {/* Results Display */}
      {analysisResult && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* ATS Score */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white text-center flex flex-col items-center justify-center shadow-lg">
              <h3 className="text-blue-100 font-semibold mb-2 uppercase tracking-wider text-sm">ATS Strength Score</h3>
              <div className="text-7xl font-black">{analysisResult.strengthScore || 0}</div>
              <div className="text-blue-200 mt-2 font-medium">/ 100</div>
              <p className="mt-4 text-sm text-blue-100 italic px-4">
                Scores above 75 generally pass standard ATS parsers.
              </p>
            </div>

            {/* Keyword Tracking */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 shadow-inner">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Keyword Tracking</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-green-700 mb-2">
                    <CheckCircle size={16} /> Discovered Keywords
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(analysisResult.keywordsFound || []).map((kw, i) => (
                      <span key={i} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-semibold">{kw}</span>
                    ))}
                    {(!analysisResult.keywordsFound || analysisResult.keywordsFound.length === 0) && (
                      <span className="text-gray-400 text-sm">No critical keywords identified.</span>
                    )}
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-orange-600 mb-2">
                    <AlertCircle size={16} /> Missing Key Terms
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(analysisResult.keywordsMissing || []).map((kw, i) => (
                      <span key={i} className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded font-semibold">{kw}</span>
                    ))}
                    {(!analysisResult.keywordsMissing || analysisResult.keywordsMissing.length === 0) && (
                      <span className="text-gray-400 text-sm">No critical keywords missing!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Actionable Suggestions */}
            <div className="bg-white border rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Improvement Suggestions</h3>
              <ul className="space-y-3">
                {(analysisResult.suggestions || []).map((sugg, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{sugg}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Sections */}
            <div className="bg-white border rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-bl-[100px] -z-10"></div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Missing Formatting/Sections</h3>
              {(!analysisResult.missingSections || analysisResult.missingSections.length === 0) ? (
                <div className="text-sm font-semibold text-green-600 flex items-center gap-2">
                  <CheckCircle size={16} /> All standard resume sections present!
                </div>
              ) : (
                <ul className="space-y-2">
                  {analysisResult.missingSections.map((sec, i) => (
                    <li key={i} className="px-3 py-2 bg-red-50 text-red-700 text-sm font-medium rounded border border-red-100">
                      {sec}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
