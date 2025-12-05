import { memo, useState } from "react";
import { getPlaceholdersByCategory } from "../utils/placeholders";

const PlaceholderSelector = memo(({ onInsertPlaceholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const categories = getPlaceholdersByCategory();

  const handlePlaceholderClick = (placeholder) => {
    onInsertPlaceholder(placeholder.key);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
        title="Insert Placeholder"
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
            d="M7 8h10M7 12h10m-7 4h7M7 4h10M7 16h10"
          />
        </svg>
        Insert Placeholder
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20 max-h-96 overflow-y-auto">
            <div className="p-3 border-b border-gray-200 bg-gray-50 sticky top-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">
                  Select Placeholder
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-2">
              {Object.entries(categories).map(([category, placeholders]) => (
                <div key={category} className="mb-3">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1 mb-1">
                    {category}
                  </div>
                  <div className="space-y-1">
                    {placeholders.map((placeholder) => (
                      <button
                        key={placeholder.key}
                        onClick={() => handlePlaceholderClick(placeholder)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-md transition-colors flex items-center justify-between group"
                      >
                        <div>
                          <div className="font-medium">{placeholder.label}</div>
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
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
});

PlaceholderSelector.displayName = "PlaceholderSelector";

export default PlaceholderSelector;

