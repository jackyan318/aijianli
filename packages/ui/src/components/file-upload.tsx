import * as React from 'react';
import { cn } from '../lib/utils';

interface FileUploadProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number;
  label?: string;
  description?: string;
  error?: string;
}

const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(
  ({ className, onFileSelect, accept = '.pdf', maxSize = 10 * 1024 * 1024, label, description, error, disabled, ...props }, ref) => {
    const [isDragging, setIsDragging] = React.useState(false);
    const [localError, setLocalError] = React.useState<string | null>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleFile = React.useCallback((file: File) => {
      setLocalError(null);

      // Validate file type
      const validTypes = accept.split(',').map(t => t.trim());
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      const mimeType = file.type;

      const isValidType = validTypes.some(type =>
        type.startsWith('.') ? fileExtension === type.toLowerCase() : mimeType === type
      );

      if (!isValidType) {
        setLocalError(`Invalid file type. Allowed: ${accept}`);
        return;
      }

      // Validate file size
      if (file.size > maxSize) {
        setLocalError(`File too large. Maximum size: ${(maxSize / 1024 / 1024).toFixed(0)}MB`);
        return;
      }

      onFileSelect(file);
    }, [accept, maxSize, onFileSelect]);

    const handleDrop = React.useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    }, [handleFile]);

    const handleDragOver = React.useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    }, []);

    const handleDragLeave = React.useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
    }, []);

    const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    }, [handleFile]);

    const displayError = error || localError;

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {label}
          </label>
        )}
        <div
          className={cn(
            'relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg transition-colors cursor-pointer',
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : displayError
                ? 'border-red-300 bg-red-50'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50',
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && inputRef.current?.click()}
        >
          <input
            type="file"
            ref={inputRef}
            accept={accept}
            onChange={handleChange}
            disabled={disabled}
            className="hidden"
            {...props}
          />
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <svg
              className="w-10 h-10 mb-3 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            {description && (
              <p className="text-xs text-gray-500">{description}</p>
            )}
          </div>
        </div>
        {displayError && (
          <p className="mt-2 text-sm text-red-500">{displayError}</p>
        )}
      </div>
    );
  }
);

FileUpload.displayName = 'FileUpload';

export { FileUpload };
