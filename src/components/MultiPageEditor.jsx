import { memo, useCallback, useRef, useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { getPlaceholdersByCategory } from "../utils/placeholders";

// Page break marker - unique identifier
const PAGE_BREAK_MARKER =
  '<div class="page-break-marker" style="border-top: 2px dashed #ccc; padding: 10px 0; margin: 20px 0; text-align: center; color: #999; font-size: 12px;">━━━ Page Break ━━━</div>';

const MultiPageEditor = memo(
  ({
    content,
    onContentChange,
    collapsed: externalCollapsed,
    onToggleCollapse,
  }) => {
    const quillRef = useRef(null);
    const [showPlaceholderMenu, setShowPlaceholderMenu] = useState(false);
    const placeholderMenuRef = useRef(null);
    const [internalCollapsed, setInternalCollapsed] = useState(false);

    const collapsed =
      externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;
    const handleToggle = () => {
      if (onToggleCollapse) {
        onToggleCollapse(!collapsed);
      } else {
        setInternalCollapsed(!internalCollapsed);
      }
    };

    const handleInsertPageBreak = useCallback(() => {
      const quill = quillRef.current;
      if (quill) {
        const range = quill.getSelection(true);
        let insertIndex = range ? range.index : quill.getLength() - 1;

        // Get text before and after cursor to determine if we're in the middle of text
        const textBefore =
          insertIndex > 0 ? quill.getText(insertIndex - 1, 1) : "";
        const textAfter =
          insertIndex < quill.getLength() - 1
            ? quill.getText(insertIndex, 1)
            : "";

        // Check if we're at the start of a line (at document start or after newline)
        const isAtLineStart = insertIndex === 0 || textBefore === "\n";

        // Check if we're at the end of a line (at document end or before newline)
        const isAtLineEnd =
          insertIndex === quill.getLength() - 1 || textAfter === "\n";

        // If cursor is in the middle of text (not at line boundaries), insert newline first
        // This ensures the page break is always on its own line
        if (!isAtLineStart && !isAtLineEnd) {
          // Cursor is in the middle of text - insert newline first to create a new line
          quill.insertText(insertIndex, "\n", "user");
          insertIndex += 1;
          quill.setSelection(insertIndex);
        } else if (!isAtLineStart && isAtLineEnd) {
          // At end of line (before newline) - insert newline to ensure page break is on its own line
          quill.insertText(insertIndex, "\n", "user");
          insertIndex += 1;
          quill.setSelection(insertIndex);
        }
        // If at line start (after newline or at document start), we're already on a new line

        // Insert the page break - it will be on its own line
        quill.clipboard.dangerouslyPasteHTML(insertIndex, PAGE_BREAK_MARKER);

        // Move cursor after the page break
        setTimeout(() => {
          // Set selection to position after the inserted page break
          quill.setSelection(insertIndex + 1);
        }, 0);
      }
    }, []);

    const handleInsertPlaceholder = useCallback((placeholder) => {
      const quill = quillRef.current;
      if (quill) {
        const range = quill.getSelection(true);
        if (range) {
          quill.insertText(range.index, placeholder, "user");
          quill.setSelection(range.index + placeholder.length);
        } else {
          const length = quill.getLength();
          quill.insertText(length - 1, placeholder, "user");
          quill.setSelection(length - 1 + placeholder.length);
        }
      }
      setShowPlaceholderMenu(false);
    }, []);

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

    const handleContentChange = useCallback(
      (content) => {
        onContentChange(content);
      },
      [onContentChange]
    );

    // Close placeholder menu when clicking outside
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (
          placeholderMenuRef.current &&
          !placeholderMenuRef.current.contains(event.target) &&
          !event.target.closest('button[title="Insert Placeholder"]')
        ) {
          setShowPlaceholderMenu(false);
        }
      };

      if (showPlaceholderMenu) {
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
          document.removeEventListener("mousedown", handleClickOutside);
      }
    }, [showPlaceholderMenu]);

    const categories = getPlaceholdersByCategory();

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col relative">
        <div className="px-3 sm:px-4 py-2 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <button
              onClick={handleToggle}
              className="flex items-center gap-2 hover:bg-gray-100 px-2 py-1 rounded transition-colors -ml-2"
            >
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  collapsed ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
              <h2 className="text-sm sm:text-base font-semibold text-gray-900">
                Content Editor
              </h2>
              {content && (
                <span className="text-xs text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded">
                  {content.length} chars
                </span>
              )}
            </button>
            {!collapsed && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleInsertPageBreak}
                  className="inline-flex items-center px-2.5 py-1.5 text-xs sm:text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors border border-indigo-200"
                  title="Insert Page Break"
                >
                  <svg
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 12h16m-7-7l7 7-7 7"
                    />
                  </svg>
                  <span className="hidden sm:inline">Page Break</span>
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowPlaceholderMenu(!showPlaceholderMenu)}
                    className="inline-flex items-center px-2.5 py-1.5 text-xs sm:text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors border border-indigo-200"
                    title="Insert Placeholder"
                  >
                    <svg
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 8h10M7 12h10m-7 4h7M7 4h10M7 16h10"
                      />
                    </svg>
                    <span className="hidden sm:inline">Placeholder</span>
                  </button>
                  {/* Placeholder Menu */}
                  {showPlaceholderMenu && (
                    <div
                      ref={placeholderMenuRef}
                      className="absolute top-full right-0 mt-1 w-72 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto"
                    >
                      <div className="p-3 border-b border-gray-200 bg-gray-50 sticky top-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-900">
                            Select Placeholder
                          </h3>
                          <button
                            onClick={() => setShowPlaceholderMenu(false)}
                            className="text-gray-400 hover:text-gray-600"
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
                        </div>
                      </div>
                      <div className="p-2">
                        {Object.entries(categories).map(
                          ([category, placeholders]) => (
                            <div key={category} className="mb-3">
                              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1 mb-1">
                                {category}
                              </div>
                              <div className="space-y-1">
                                {placeholders.map((placeholder) => (
                                  <button
                                    key={placeholder.key}
                                    onClick={() =>
                                      handleInsertPlaceholder(placeholder.key)
                                    }
                                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-md transition-colors flex items-center justify-between group"
                                  >
                                    <div>
                                      <div className="font-medium">
                                        {placeholder.label}
                                      </div>
                                      <div className="text-xs text-gray-500 group-hover:text-indigo-600">
                                        {placeholder.key}
                                      </div>
                                    </div>
                                    <svg
                                      className="w-4 h-4 text-gray-400 group-hover:text-indigo-600"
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
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Editor */}
        {!collapsed && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden p-2 sm:p-4">
            <ReactQuill
              ref={(el) => {
                if (el) {
                  quillRef.current = el.getEditor();
                }
              }}
              theme="snow"
              value={content || ""}
              onChange={handleContentChange}
              placeholder="Start typing your content... Use buttons above to insert page breaks or placeholders"
              className="quill-editor flex-1 flex flex-col min-h-0"
              modules={quillModules}
            />
          </div>
        )}
        {collapsed && (
          <div className="p-4 text-center text-sm text-gray-500 border-t border-gray-200">
            Click to expand content editor
          </div>
        )}
      </div>
    );
  }
);

MultiPageEditor.displayName = "MultiPageEditor";

export default MultiPageEditor;
