import { memo, useState, useCallback, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import PlaceholderSelector from "./PlaceholderSelector";

const MultiPageEditor = memo(({ pages, onPagesChange }) => {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const quillRefs = useRef({});

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ indent: "-1" }, { indent: "+1" }],
      [{ align: [] }],
      ["link"],
      ["clean"],
    ],
  };

  const handlePageContentChange = useCallback(
    (index, content) => {
      const newPages = [...pages];
      newPages[index] = content;
      onPagesChange(newPages);
    },
    [pages, onPagesChange]
  );

  const handleAddPage = useCallback(() => {
    const newPages = [...pages, ""];
    onPagesChange(newPages);
    setActivePageIndex(newPages.length - 1);
  }, [pages, onPagesChange]);

  const handleDeletePage = useCallback(
    (index) => {
      if (pages.length <= 1) {
        // Keep at least one page
        return;
      }
      const newPages = pages.filter((_, i) => i !== index);
      onPagesChange(newPages);
      // Adjust active page index
      if (activePageIndex >= newPages.length) {
        setActivePageIndex(newPages.length - 1);
      } else if (activePageIndex === index && index > 0) {
        setActivePageIndex(index - 1);
      }
    },
    [pages, onPagesChange, activePageIndex]
  );

  const handlePageClick = useCallback((index) => {
    setActivePageIndex(index);
  }, []);

  const handleInsertPlaceholder = useCallback((placeholder) => {
    const quill = quillRefs.current[activePageIndex];
    if (quill) {
      const range = quill.getSelection(true);
      if (range) {
        quill.insertText(range.index, placeholder, 'user');
        quill.setSelection(range.index + placeholder.length);
      } else {
        // If no selection, insert at the end
        const length = quill.getLength();
        quill.insertText(length - 1, placeholder, 'user');
        quill.setSelection(length - 1 + placeholder.length);
      }
    }
  }, [activePageIndex]);

  const currentPageContent = pages[activePageIndex] || "";

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Letter Content
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Manage multiple pages - Add, edit, or delete pages as needed
            </p>
          </div>
          <button
            onClick={handleAddPage}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex-shrink-0"
          >
            <svg
              className="w-4 h-4 mr-1.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Page
          </button>
        </div>
      </div>

      {/* Page Tabs */}
      <div className="px-4 py-2 border-b border-gray-200 bg-white overflow-x-auto flex-shrink-0">
        <div className="flex items-center gap-2 min-w-max">
          {pages.map((_, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex-shrink-0 ${
                activePageIndex === index
                  ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-transparent"
              }`}
              onClick={() => handlePageClick(index)}
            >
              <span className="text-sm font-medium whitespace-nowrap">Page {index + 1}</span>
              {pages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeletePage(index);
                  }}
                  className="ml-1 text-gray-500 hover:text-red-600 transition-colors flex-shrink-0"
                  aria-label={`Delete page ${index + 1}`}
                >
                  <svg
                    className="w-4 h-4"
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
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="p-4 flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="mb-2 flex items-center justify-between flex-shrink-0">
          <div className="text-xs text-gray-500">
            Editing Page {activePageIndex + 1} of {pages.length}
          </div>
          <PlaceholderSelector onInsertPlaceholder={handleInsertPlaceholder} />
        </div>
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <ReactQuill
            ref={(el) => {
              if (el) {
                quillRefs.current[activePageIndex] = el.getEditor();
              }
            }}
            theme="snow"
            value={currentPageContent}
            onChange={(content) => handlePageContentChange(activePageIndex, content)}
            placeholder={`Start typing content for page ${activePageIndex + 1}...`}
            className="quill-editor flex-1 flex flex-col min-h-0"
            modules={quillModules}
            key={activePageIndex} // Force re-render on page change
          />
        </div>
      </div>
    </div>
  );
});

MultiPageEditor.displayName = "MultiPageEditor";

export default MultiPageEditor;

