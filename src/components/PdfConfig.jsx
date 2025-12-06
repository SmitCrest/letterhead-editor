import { memo, useCallback, useState } from "react";

const PdfConfig = memo(({ config, onConfigChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleMarginChange = useCallback(
    (field, value, isOtherPages = false) => {
      const numValue = parseFloat(value) || 0;
      if (isOtherPages) {
        onConfigChange({
          ...config,
          otherPagesMargins: {
            ...(config.otherPagesMargins || {}),
            [field]: numValue,
          },
        });
      } else {
        onConfigChange({
          ...config,
          margins: {
            ...config.margins,
            [field]: numValue,
          },
        });
      }
    },
    [config, onConfigChange]
  );

  const handleRepeatHeaderFooterChange = useCallback(
    (checked) => {
      onConfigChange({
        ...config,
        repeatHeaderFooter: checked,
        // Clear other pages margins if repeat is enabled
        ...(checked ? { otherPagesMargins: undefined } : {}),
      });
    },
    [config, onConfigChange]
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 sm:px-4 py-2 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <h3 className="text-xs sm:text-sm font-semibold text-gray-900">
            PDF Config
          </h3>
          <span className="text-xs text-gray-500 hidden sm:inline">
            • Margins: {config.margins.top}/{config.margins.right}/
            {config.margins.bottom}/{config.margins.left}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${
            isOpen ? "rotate-180" : ""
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
      </button>

      {isOpen && (
        <div className="px-3 sm:px-4 py-3 border-t border-gray-200 space-y-3 sm:space-y-4 max-h-96 overflow-y-auto">
          {/* First Page Margins Configuration */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              First Page Margins (points)
            </label>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Top</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={config.margins.top}
                  onChange={(e) => handleMarginChange("top", e.target.value)}
                  className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Right
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={config.margins.right}
                  onChange={(e) => handleMarginChange("right", e.target.value)}
                  className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Bottom
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={config.margins.bottom}
                  onChange={(e) => handleMarginChange("bottom", e.target.value)}
                  className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Left</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={config.margins.left}
                  onChange={(e) => handleMarginChange("left", e.target.value)}
                  className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Other Pages Margins (only show when repeat is disabled) */}
          {!config.repeatHeaderFooter && (
            <div className="pt-2 border-t border-gray-200">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Other Pages Margins (points)
                <span className="ml-1 text-xs text-gray-500 font-normal">
                  (pages without header/footer)
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Top
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={config.otherPagesMargins?.top || config.margins.top}
                    onChange={(e) =>
                      handleMarginChange("top", e.target.value, true)
                    }
                    className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Right
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      config.otherPagesMargins?.right || config.margins.right
                    }
                    onChange={(e) =>
                      handleMarginChange("right", e.target.value, true)
                    }
                    className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Bottom
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      config.otherPagesMargins?.bottom || config.margins.bottom
                    }
                    onChange={(e) =>
                      handleMarginChange("bottom", e.target.value, true)
                    }
                    className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Left
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      config.otherPagesMargins?.left || config.margins.left
                    }
                    onChange={(e) =>
                      handleMarginChange("left", e.target.value, true)
                    }
                    className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Repeat Header/Footer Option */}
          <div className="pt-2 border-t border-gray-200">
            <label className="flex items-start cursor-pointer">
              <input
                type="checkbox"
                checked={config.repeatHeaderFooter}
                onChange={(e) =>
                  handleRepeatHeaderFooterChange(e.target.checked)
                }
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 mt-0.5 flex-shrink-0"
              />
              <span className="ml-2 text-xs sm:text-sm text-gray-700">
                Repeat header and footer on new pages
              </span>
            </label>
            <p className="ml-6 mt-1 text-xs text-gray-500 hidden sm:block">
              {config.repeatHeaderFooter
                ? "When enabled, the letterhead header and footer will be repeated on each new page created by page breaks."
                : "When disabled, pages after the first will not have header/footer. You can configure different margins for those pages above."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

PdfConfig.displayName = "PdfConfig";

export default PdfConfig;
