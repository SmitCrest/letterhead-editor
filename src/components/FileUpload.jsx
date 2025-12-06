import { memo } from "react";

const FileUpload = memo(({ letterheadFile, onFileChange, onFileRemove }) => {
  if (letterheadFile) {
    // Show compact file info when file is uploaded
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-3 sm:px-4 py-2 flex items-center justify-between">
          <div className="flex items-center min-w-0 flex-1">
            <svg
              className="h-4 w-4 text-green-500 mr-2 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                {letterheadFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {(letterheadFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <button
            onClick={onFileRemove}
            className="ml-2 text-gray-400 hover:text-red-600 flex-shrink-0 transition-colors"
            aria-label="Remove file"
            title="Remove file"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Show upload area when no file is uploaded
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-3 sm:p-4">
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center px-4 py-3 border-2 border-gray-300 border-dashed rounded-lg hover:border-indigo-400 transition-colors cursor-pointer"
        >
          <svg
            className="mx-auto h-6 w-6 text-gray-400 mb-1"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-xs sm:text-sm text-gray-600 font-medium">
            Upload Letterhead
          </span>
          <span className="text-xs text-gray-500 mt-0.5">PDF file</span>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            accept=".pdf"
            className="sr-only"
            onChange={(e) =>
              e.target.files[0] && onFileChange(e.target.files[0])
            }
          />
        </label>
      </div>
    </div>
  );
});

FileUpload.displayName = "FileUpload";

export default FileUpload;
