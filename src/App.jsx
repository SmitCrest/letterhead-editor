import { useState, useCallback } from "react";
import { usePdfGenerator } from "./hooks/usePdfGenerator";
import Header from "./components/Header";
import FileUpload from "./components/FileUpload";
import MultiPageEditor from "./components/MultiPageEditor";
import Preview from "./components/Preview";
import PlaceholderValuesForm from "./components/PlaceholderValuesForm";
import PdfConfig from "./components/PdfConfig";

function App() {
  // Single content editor instead of pages array
  const [content, setContent] = useState("");
  const [letterheadFile, setLetterheadFile] = useState(null);
  const [placeholderValues, setPlaceholderValues] = useState({});
  const [showPlaceholderForm, setShowPlaceholderForm] = useState(false);
  const [pdfConfig, setPdfConfig] = useState({
    margins: { top: 140, right: 60, bottom: 100, left: 60 },
    repeatHeaderFooter: true,
  });

  const { previewUrl, isGenerating, error } = usePdfGenerator(
    letterheadFile,
    content,
    placeholderValues,
    pdfConfig
  );

  const handleFileChange = useCallback((file) => {
    setLetterheadFile(file);
  }, []);

  const handleFileRemove = useCallback(() => {
    setLetterheadFile(null);
  }, []);

  const handleContentChange = useCallback((newContent) => {
    setContent(newContent);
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

  const handleConfigChange = useCallback((newConfig) => {
    setPdfConfig(newConfig);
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
          <div className="flex flex-col space-y-2 min-h-0 h-full">
            {/* FileUpload and PdfConfig in a single row */}
            <div className="flex-shrink-0 flex flex-col sm:flex-row gap-2">
              <div className="flex-shrink-0">
                <FileUpload
                  letterheadFile={letterheadFile}
                  onFileChange={handleFileChange}
                  onFileRemove={handleFileRemove}
                />
              </div>
              <div className="flex-1 min-w-0">
                <PdfConfig
                  config={pdfConfig}
                  onConfigChange={handleConfigChange}
                />
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <MultiPageEditor
                content={content}
                onContentChange={handleContentChange}
              />
            </div>
          </div>

          {/* Preview Side */}
          <div className="lg:sticky lg:top-4 h-full min-h-0">
            <Preview
              previewUrl={previewUrl}
              isGenerating={isGenerating}
              letterheadFile={letterheadFile}
              pageCount={
                content
                  ? (
                      content.match(
                        /<div\s+class=["']page-break-marker["'][^>]*>.*?<\/div>/gis
                      ) || []
                    ).length + 1
                  : 0
              }
              error={error}
            />
          </div>
        </div>
      </main>

      {/* Placeholder Values Form Modal */}
      <PlaceholderValuesForm
        isOpen={showPlaceholderForm}
        onClose={() => setShowPlaceholderForm(false)}
        onSave={handlePlaceholderValuesSave}
        content={content}
      />
    </div>
  );
}

export default App;
