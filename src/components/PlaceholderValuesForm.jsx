import { memo, useState, useEffect } from "react";
import {
  PLACEHOLDERS,
  extractPlaceholders,
  replacePlaceholders,
} from "../utils/placeholders";

const PlaceholderValuesForm = memo(({ isOpen, onClose, onSave, content }) => {
  const [values, setValues] = useState({});
  const [extractedPlaceholders, setExtractedPlaceholders] = useState([]);

  useEffect(() => {
    if (isOpen && content) {
      // Extract all unique placeholders from content
      const allPlaceholders = new Set();
      const placeholders = extractPlaceholders(content);
      placeholders.forEach((p) => allPlaceholders.add(p));
      setExtractedPlaceholders(Array.from(allPlaceholders));

      // Initialize values with existing or empty
      const initialValues = {};
      Array.from(allPlaceholders).forEach((placeholder) => {
        const key = placeholder.replace(/[{}]/g, "");
        initialValues[key] = values[key] || "";
      });
      setValues(initialValues);
    }
  }, [isOpen, content]);

  const handleChange = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave(values);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 bg-indigo-50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Enter Placeholder Values
            </h2>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-5 h-5"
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

        <div className="flex-1 overflow-y-auto p-6">
          {extractedPlaceholders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No placeholders found in your content.</p>
              <p className="text-sm mt-2">
                Add placeholders using the "Insert Placeholder" button.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {extractedPlaceholders.map((placeholder) => {
                const key = placeholder.replace(/[{}]/g, "");
                const placeholderInfo = Object.values(PLACEHOLDERS).find(
                  (p) => p.key === placeholder
                );
                const label = placeholderInfo?.label || key;
                const example = placeholderInfo?.example || "";

                return (
                  <div key={placeholder}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                      <span className="ml-2 text-xs text-gray-500 font-normal">
                        ({placeholder})
                      </span>
                    </label>
                    <input
                      type="text"
                      value={values[key] || ""}
                      onChange={(e) => handleChange(key, e.target.value)}
                      placeholder={example ? `e.g., ${example}` : "Enter value"}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={extractedPlaceholders.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Save & Update Preview
          </button>
        </div>
      </div>
    </div>
  );
});

PlaceholderValuesForm.displayName = "PlaceholderValuesForm";

export default PlaceholderValuesForm;
