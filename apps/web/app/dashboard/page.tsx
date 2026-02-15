'use client';

import { useState, useCallback } from 'react';
import { Button, FileUpload, Card, CardHeader, CardTitle, CardContent, Badge, Spinner } from '@aijianli/ui';
import type { Resume, AISuggestion } from '@aijianli/shared';

export default function DashboardPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [currentResume, setCurrentResume] = useState<Resume | null>(null);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/resume/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.error?.message || 'Upload failed');
        return;
      }

      // Start polling for status
      pollResumeStatus(data.data.resume_id);
    } catch (error) {
      alert('An error occurred during upload');
    } finally {
      setIsUploading(false);
    }
  }, []);

  const pollResumeStatus = async (resumeId: string) => {
    setIsProcessing(true);

    const poll = async () => {
      try {
        const response = await fetch(`/api/resume/${resumeId}`);
        const data = await response.json();

        if (data.data?.status === 'optimized') {
          setCurrentResume(data.data);
          await fetchSuggestions(resumeId);
          setIsProcessing(false);
          return;
        }

        if (data.data?.status === 'failed') {
          alert('Processing failed. Please try again.');
          setIsProcessing(false);
          return;
        }

        // Continue polling
        setTimeout(poll, 2000);
      } catch {
        setTimeout(poll, 2000);
      }
    };

    poll();
  };

  const fetchSuggestions = async (resumeId: string) => {
    try {
      const response = await fetch(`/api/resume/${resumeId}/suggestions`);
      const data = await response.json();
      setSuggestions(data.data || []);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
  };

  const handleApplySuggestion = async (suggestionId: string) => {
    try {
      const response = await fetch(`/api/resume/${currentResume?.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestionId }),
      });

      if (response.ok) {
        // Update suggestion status
        setSuggestions(prev =>
          prev.map(s => s.id === suggestionId ? { ...s, isApplied: true } : s)
        );
      }
    } catch (error) {
      console.error('Failed to apply suggestion:', error);
    }
  };

  const handleDownload = async () => {
    if (!currentResume) return;

    try {
      const response = await fetch(`/api/resume/${currentResume.id}/export`, {
        method: 'POST',
      });

      const data = await response.json();

      if (data.data?.download_url) {
        window.open(data.data.download_url, '_blank');
      }
    } catch (error) {
      console.error('Failed to download:', error);
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      content: 'Content',
      format: 'Format',
      keyword: 'Keywords',
      grammar: 'Grammar',
      achievement: 'Achievement',
    };
    return labels[category] || category;
  };

  const getBadgeVariant = (category: string) => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      content: 'info',
      format: 'warning',
      keyword: 'success',
      grammar: 'error',
      achievement: 'default',
    };
    return variants[category] || 'default';
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Dashboard</h1>
        <p className="text-gray-600 mt-1">Upload and optimize your resumes</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Resume</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            onFileSelect={handleFileSelect}
            accept=".pdf"
            maxSize={10 * 1024 * 1024}
            description="PDF only, max 10MB"
            disabled={isUploading || isProcessing}
          />
          {(isUploading || isProcessing) && (
            <div className="mt-4 flex items-center space-x-2 text-gray-600">
              <Spinner size="sm" />
              <span>
                {isUploading ? 'Uploading...' : 'AI is analyzing your resume...'}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Resume Section */}
      {currentResume && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Current Resume</CardTitle>
              <div className="flex space-x-2">
                <Badge variant="success">Optimized</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">{currentResume.originalFilename}</p>
                <p className="text-sm text-gray-500">
                  Uploaded {new Date(currentResume.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Button onClick={handleDownload}>Download PDF</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Suggestions Section */}
      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>AI Suggestions ({suggestions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className={`p-4 rounded-lg border ${
                    suggestion.isApplied
                      ? 'bg-green-50 border-green-200'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Badge variant={getBadgeVariant(suggestion.category)}>
                        {getCategoryLabel(suggestion.category)}
                      </Badge>
                      <span className="text-sm font-medium">{suggestion.section}</span>
                    </div>
                    {!suggestion.isApplied && (
                      <Button
                        size="sm"
                        onClick={() => handleApplySuggestion(suggestion.id)}
                      >
                        Apply
                      </Button>
                    )}
                  </div>

                  {suggestion.originalText && (
                    <div className="mb-2 p-2 bg-red-50 rounded text-sm">
                      <p className="text-gray-500 text-xs mb-1">Original:</p>
                      <p className="text-gray-700">{suggestion.originalText}</p>
                    </div>
                  )}

                  <div className="mb-2 p-2 bg-green-50 rounded text-sm">
                    <p className="text-gray-500 text-xs mb-1">Suggested:</p>
                    <p className="text-gray-700">{suggestion.suggestedText}</p>
                  </div>

                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Why: </span>
                    {suggestion.reason}
                  </p>

                  {suggestion.isApplied && (
                    <p className="mt-2 text-sm text-green-600 font-medium">
                      Applied
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
