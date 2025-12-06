import { useState, useCallback, useEffect } from "react";
import { usePdfGenerator } from "./hooks/usePdfGenerator";
import Header from "./components/Header";
import HeaderFooterEditor from "./components/HeaderFooterEditor";
import MultiPageEditor from "./components/MultiPageEditor";
import Preview from "./components/Preview";
import PlaceholderValuesForm from "./components/PlaceholderValuesForm";
import PdfConfig from "./components/PdfConfig";
import MockLayoutPreview from "./components/MockLayoutPreview";

function App() {
  // Single content editor instead of pages array
  const [content, setContent] = useState("");
  const [letterheadFile, setLetterheadFile] = useState(null);
  const [headerFooterConfig, setHeaderFooterConfig] = useState({
    headerImage: null,
    headerImageUrl: null,
    headerHeight: 100,
    headerRule: "all",
    footerImage: null,
    footerImageUrl: null,
    footerHeight: 80,
    footerRule: "all",
  });
  const [placeholderValues, setPlaceholderValues] = useState({});
  const [showPlaceholderForm, setShowPlaceholderForm] = useState(false);
  const [pdfConfig, setPdfConfig] = useState({
    margins: { top: 60, right: 60, bottom: 60, left: 60 },
  });

  // Collapsible state
  const [contentCollapsed, setContentCollapsed] = useState(false);

  // Determine active section
  const hasHeaderFooter =
    headerFooterConfig?.headerImage || headerFooterConfig?.footerImage;
  const hasContent = content && content.trim() !== "";

  // Default to layout preview when header/footer are active, otherwise PDF preview
  const [showLayoutPreview, setShowLayoutPreview] = useState(hasHeaderFooter);

  // Update preview mode when header/footer changes
  useEffect(() => {
    if (hasHeaderFooter) {
      setShowLayoutPreview(true);
    }
  }, [hasHeaderFooter]);

  const { previewUrl, isGenerating, error } = usePdfGenerator(
    letterheadFile,
    content,
    placeholderValues,
    pdfConfig,
    headerFooterConfig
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

  const handleHeaderFooterConfigChange = useCallback((newConfig) => {
    setHeaderFooterConfig(newConfig);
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
            {/* Header/Footer Editor and PdfConfig */}
            <div className="flex-shrink-0 space-y-2">
              <HeaderFooterEditor
                headerFooterConfig={headerFooterConfig}
                onConfigChange={handleHeaderFooterConfigChange}
              />
              <PdfConfig
                config={pdfConfig}
                onConfigChange={handleConfigChange}
                headerFooterConfig={headerFooterConfig}
              />
            </div>

            {/* Content Editor */}
            <div
              className={`${
                contentCollapsed ? "flex-shrink-0" : "flex-1"
              } min-h-0 overflow-hidden`}
            >
              <MultiPageEditor
                content={content}
                onContentChange={handleContentChange}
                collapsed={contentCollapsed}
                onToggleCollapse={setContentCollapsed}
              />
            </div>
          </div>

          {/* Preview Side */}
          <div className="lg:sticky lg:top-4 h-full min-h-0 flex flex-col gap-2">
            {/* Preview Toggle - Only show when header/footer is active */}
            {hasHeaderFooter && (
              <div className="flex-shrink-0 bg-white rounded-lg shadow-sm border border-gray-200 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-700">
                    Preview
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowLayoutPreview(true)}
                      className={`text-xs px-2.5 py-1 rounded transition-colors font-medium ${
                        showLayoutPreview
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      Layout
                    </button>
                    <button
                      onClick={() => setShowLayoutPreview(false)}
                      className={`text-xs px-2.5 py-1 rounded transition-colors font-medium ${
                        !showLayoutPreview
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      PDF
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Conditional Preview */}
            {hasHeaderFooter && showLayoutPreview ? (
              <div className="flex-1 min-h-0">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
                  <div className="px-3 py-2 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-blue-600 flex-shrink-0">
                    <h3 className="text-xs font-semibold text-white">
                      Layout Preview
                    </h3>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden bg-gray-100 flex flex-col">
                    <MockLayoutPreview
                      headerFooterConfig={headerFooterConfig}
                      content={content}
                      onContentChange={handleContentChange}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0">
                <Preview
                  previewUrl={previewUrl}
                  isGenerating={isGenerating}
                  letterheadFile={
                    letterheadFile ||
                    headerFooterConfig?.headerImage ||
                    headerFooterConfig?.footerImage
                  }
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
            )}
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
