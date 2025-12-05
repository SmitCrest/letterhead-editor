import { useState, useCallback } from "react";
import { usePdfGenerator } from "./hooks/usePdfGenerator";
import Header from "./components/Header";
import FileUpload from "./components/FileUpload";
import MultiPageEditor from "./components/MultiPageEditor";
import Preview from "./components/Preview";
import PlaceholderValuesForm from "./components/PlaceholderValuesForm";

function App() {
  // Initialize with one empty page
  const [pages, setPages] = useState([""]);
  const [letterheadFile, setLetterheadFile] = useState(null);
  const [placeholderValues, setPlaceholderValues] = useState({});
  const [showPlaceholderForm, setShowPlaceholderForm] = useState(false);

  const { previewUrl, isGenerating, error } = usePdfGenerator(
    letterheadFile,
    pages,
    placeholderValues
  );

  const handleFileChange = useCallback((file) => {
    setLetterheadFile(file);
  }, []);

  const handleFileRemove = useCallback(() => {
    setLetterheadFile(null);
  }, []);

  const handlePagesChange = useCallback((newPages) => {
    setPages(newPages);
  }, []);

  const handleDownload = useCallback(() => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = "Letter_with_Letterhead.pdf";
    a.click();
  }, [previewUrl]);

  const handlePlaceholderValuesSave = useCallback((values) => {
    setPlaceholderValues(values);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      <Header
        onDownload={handleDownload}
        previewUrl={previewUrl}
        isGenerating={isGenerating}
        onOpenPlaceholderForm={() => setShowPlaceholderForm(true)}
      />

      {/* Main Content - Full Width */}
      <main className="flex-1 w-full px-3 sm:px-4 lg:px-6 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 h-[calc(100vh-100px)] max-h-[calc(100vh-100px)]">
          {/* Editor Side */}
          <div className="flex flex-col space-y-3 min-h-0 h-full">
            <div className="flex-shrink-0">
              <FileUpload
                letterheadFile={letterheadFile}
                onFileChange={handleFileChange}
                onFileRemove={handleFileRemove}
              />
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <MultiPageEditor
                pages={pages}
                onPagesChange={handlePagesChange}
              />
            </div>
          </div>

          {/* Preview Side */}
          <div className="lg:sticky lg:top-4 h-full min-h-0">
            <Preview
              previewUrl={previewUrl}
              isGenerating={isGenerating}
              letterheadFile={letterheadFile}
              pageCount={pages.filter((p) => p.trim() !== "").length}
            />
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg
                className="h-5 w-5 text-red-500 mr-2"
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
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}
      </main>

      {/* Placeholder Values Form Modal */}
      <PlaceholderValuesForm
        isOpen={showPlaceholderForm}
        onClose={() => setShowPlaceholderForm(false)}
        onSave={handlePlaceholderValuesSave}
        pages={pages}
      />
    </div>
  );
}

export default App;
