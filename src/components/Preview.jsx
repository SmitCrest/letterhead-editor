import { memo } from "react";

const Preview = memo(
  ({ previewUrl, isGenerating, letterheadFile, pageCount, error }) => {
    // Check if error is related to content being too long
    const isContentTooLong = error && error.includes("CONTENT_TOO_LONG");
    // Clean up error message for display (remove prefix if present)
    let errorMessage = error || "";
    if (errorMessage.includes("CONTENT_TOO_LONG:")) {
      errorMessage = errorMessage.replace("CONTENT_TOO_LONG:", "").trim();
    }

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
        <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-blue-600">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Live Preview</h2>
            {isGenerating && (
              <div className="flex items-center text-white/90">
                <svg
                  className="animate-spin h-4 w-4 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span className="text-xs">Generating...</span>
              </div>
            )}
          </div>
        </div>
        <div className="p-4 bg-gray-50 flex-1 min-h-0 flex items-center justify-center">
          {error && !isGenerating ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4 max-w-md">
              <div className="rounded-full bg-red-100 p-5 mb-4">
                <svg
                  className="h-10 w-10 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-red-900 mb-2">
                {isContentTooLong ? "Content Too Long" : "PDF Generation Error"}
              </h3>
              <p className="text-sm text-red-700 mb-4">{errorMessage}</p>
              {isContentTooLong && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <strong>Tip:</strong> Use the "Page Break" button in the
                    editor to split your content into multiple pages.
                  </p>
                </div>
              )}
            </div>
          ) : previewUrl ? (
            <div className="relative bg-white rounded-lg shadow-lg overflow-hidden w-full h-full">
              <iframe
                src={previewUrl}
                className="w-full h-full border-0"
                title="PDF Preview"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="rounded-full bg-gray-100 p-5 mb-4">
                <svg
                  className="h-10 w-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-gray-900 mb-2">
                {letterheadFile
                  ? "Start typing to see preview"
                  : "Upload letterhead to begin"}
              </h3>
              <p className="text-sm text-gray-500 max-w-sm">
                {letterheadFile
                  ? pageCount > 0
                    ? `Your ${pageCount} page${
                        pageCount > 1 ? "s" : ""
                      } will appear here in real-time.`
                    : "Your letter content will appear here in real-time as you type."
                  : "Upload a PDF letterhead template and start writing your letter to see the live preview."}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Preview.displayName = "Preview";

export default Preview;
