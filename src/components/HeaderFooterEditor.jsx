import { memo, useState, useCallback, useRef, useEffect } from "react";

const RECOMMENDED_HEADER_RATIO =
  "Recommended: 210mm width (maintain aspect ratio)";
const RECOMMENDED_FOOTER_RATIO =
  "Recommended: 210mm width (maintain aspect ratio)";

const HeaderFooterEditor = memo(({ headerFooterConfig, onConfigChange }) => {
  const headerInputRef = useRef(null);
  const footerInputRef = useRef(null);
  const [headerPreview, setHeaderPreview] = useState(
    headerFooterConfig?.headerImageUrl || null
  );
  const [footerPreview, setFooterPreview] = useState(
    headerFooterConfig?.footerImageUrl || null
  );
  const [headerCollapsed, setHeaderCollapsed] = useState(
    !!headerFooterConfig?.headerImage
  );
  const [footerCollapsed, setFooterCollapsed] = useState(
    !!headerFooterConfig?.footerImage
  );

  // Sync preview URLs with config
  useEffect(() => {
    if (headerFooterConfig?.headerImageUrl) {
      setHeaderPreview(headerFooterConfig.headerImageUrl);
      if (headerFooterConfig?.headerImage) {
        setHeaderCollapsed(true);
      }
    } else if (!headerFooterConfig?.headerImage) {
      setHeaderPreview(null);
      setHeaderCollapsed(false);
    }
  }, [headerFooterConfig?.headerImageUrl, headerFooterConfig?.headerImage]);

  useEffect(() => {
    if (headerFooterConfig?.footerImageUrl) {
      setFooterPreview(headerFooterConfig.footerImageUrl);
      if (headerFooterConfig?.footerImage) {
        setFooterCollapsed(true);
      }
    } else if (!headerFooterConfig?.footerImage) {
      setFooterPreview(null);
      setFooterCollapsed(false);
    }
  }, [headerFooterConfig?.footerImageUrl, headerFooterConfig?.footerImage]);

  const handleHeaderUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) {
        if (!file.type.startsWith("image/")) {
          alert("Please upload an image file");
          return;
        }
        const previewUrl = URL.createObjectURL(file);
        setHeaderPreview(previewUrl);
        setHeaderCollapsed(true);
        onConfigChange({
          ...headerFooterConfig,
          headerImage: file,
          headerImageUrl: previewUrl,
        });
      }
    },
    [headerFooterConfig, onConfigChange]
  );

  const handleFooterUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) {
        if (!file.type.startsWith("image/")) {
          alert("Please upload an image file");
          return;
        }
        const previewUrl = URL.createObjectURL(file);
        setFooterPreview(previewUrl);
        setFooterCollapsed(true);
        onConfigChange({
          ...headerFooterConfig,
          footerImage: file,
          footerImageUrl: previewUrl,
        });
      }
    },
    [headerFooterConfig, onConfigChange]
  );

  const handleRemoveHeader = useCallback(() => {
    if (headerPreview && headerPreview.startsWith("blob:")) {
      URL.revokeObjectURL(headerPreview);
    }
    setHeaderPreview(null);
    setHeaderCollapsed(false);
    const newConfig = { ...headerFooterConfig };
    delete newConfig.headerImage;
    delete newConfig.headerImageUrl;
    newConfig.headerHeight = 100;
    onConfigChange(newConfig);
  }, [headerPreview, headerFooterConfig, onConfigChange]);

  const handleRemoveFooter = useCallback(() => {
    if (footerPreview && footerPreview.startsWith("blob:")) {
      URL.revokeObjectURL(footerPreview);
    }
    setFooterPreview(null);
    setFooterCollapsed(false);
    const newConfig = { ...headerFooterConfig };
    delete newConfig.footerImage;
    delete newConfig.footerImageUrl;
    newConfig.footerHeight = 80;
    onConfigChange(newConfig);
  }, [footerPreview, headerFooterConfig, onConfigChange]);

  const handleHeaderHeightChange = useCallback(
    (value) => {
      const height = Math.max(20, Math.min(300, parseFloat(value) || 100));
      onConfigChange({
        ...headerFooterConfig,
        headerHeight: height,
      });
    },
    [headerFooterConfig, onConfigChange]
  );

  const handleFooterHeightChange = useCallback(
    (value) => {
      const height = Math.max(20, Math.min(300, parseFloat(value) || 80));
      onConfigChange({
        ...headerFooterConfig,
        footerHeight: height,
      });
    },
    [headerFooterConfig, onConfigChange]
  );

  const handlePageRuleChange = useCallback(
    (field, value) => {
      onConfigChange({
        ...headerFooterConfig,
        [field]: value,
      });
    },
    [headerFooterConfig, onConfigChange]
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <h3 className="text-xs font-semibold text-gray-900 px-3 py-2 bg-gray-50 border-b border-gray-200">
        Header & Footer
      </h3>

      <div className="p-2 space-y-2">
        {/* Header Section */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setHeaderCollapsed(!headerCollapsed)}
            className="w-full px-2 py-1.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-700">
                Header
              </label>
              {headerFooterConfig?.headerImage && (
                <span className="text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                  ✓
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!headerFooterConfig?.headerImage}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  if (e.target.checked && !headerFooterConfig?.headerImage) {
                    headerInputRef.current?.click();
                  } else if (!e.target.checked) {
                    handleRemoveHeader();
                  }
                }}
                className="w-3 h-3 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <svg
                className={`w-3 h-3 text-gray-400 transition-transform ${
                  headerCollapsed ? "rotate-180" : ""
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
            </div>
          </button>

          {!headerCollapsed && (
            <div className="p-2 space-y-2 border-t border-gray-200">
              {headerFooterConfig?.headerImage && (
                <>
                  <div className="border border-gray-200 rounded p-1.5 bg-gray-50">
                    <img
                      src={headerPreview}
                      alt="Header preview"
                      className="w-full h-auto rounded"
                      style={{
                        maxHeight: `${
                          headerFooterConfig.headerHeight || 100
                        }px`,
                        objectFit: "contain",
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-gray-600">
                      Height: {headerFooterConfig.headerHeight || 100}px
                    </label>
                    <input
                      type="range"
                      min="20"
                      max="300"
                      step="5"
                      value={headerFooterConfig.headerHeight || 100}
                      onChange={(e) => handleHeaderHeightChange(e.target.value)}
                      className="w-full"
                    />
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-gray-700">
                        Display Rule
                      </label>
                      <select
                        value={headerFooterConfig.headerRule || "all"}
                        onChange={(e) =>
                          handlePageRuleChange("headerRule", e.target.value)
                        }
                        className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="all">All Pages</option>
                        <option value="first">First Page Only</option>
                        <option value="except-first">All Except First</option>
                      </select>
                    </div>
                    <button
                      onClick={handleRemoveHeader}
                      className="w-full text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </>
              )}

              {!headerFooterConfig?.headerImage && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center hover:border-indigo-400 transition-colors">
                  <input
                    ref={headerInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleHeaderUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => headerInputRef.current?.click()}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    + Upload Header
                  </button>
                  <p className="text-xs text-gray-500 mt-1">
                    {RECOMMENDED_HEADER_RATIO}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Section */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setFooterCollapsed(!footerCollapsed)}
            className="w-full px-2 py-1.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-700">
                Footer
              </label>
              {headerFooterConfig?.footerImage && (
                <span className="text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                  ✓
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!headerFooterConfig?.footerImage}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  if (e.target.checked && !headerFooterConfig?.footerImage) {
                    footerInputRef.current?.click();
                  } else if (!e.target.checked) {
                    handleRemoveFooter();
                  }
                }}
                className="w-3 h-3 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <svg
                className={`w-3 h-3 text-gray-400 transition-transform ${
                  footerCollapsed ? "rotate-180" : ""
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
            </div>
          </button>

          {!footerCollapsed && (
            <div className="p-2 space-y-2 border-t border-gray-200">
              {headerFooterConfig?.footerImage && (
                <>
                  <div className="border border-gray-200 rounded p-1.5 bg-gray-50">
                    <img
                      src={footerPreview}
                      alt="Footer preview"
                      className="w-full h-auto rounded"
                      style={{
                        maxHeight: `${headerFooterConfig.footerHeight || 80}px`,
                        objectFit: "contain",
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-gray-600">
                      Height: {headerFooterConfig.footerHeight || 80}px
                    </label>
                    <input
                      type="range"
                      min="20"
                      max="300"
                      step="5"
                      value={headerFooterConfig.footerHeight || 80}
                      onChange={(e) => handleFooterHeightChange(e.target.value)}
                      className="w-full"
                    />
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-gray-700">
                        Display Rule
                      </label>
                      <select
                        value={headerFooterConfig.footerRule || "all"}
                        onChange={(e) =>
                          handlePageRuleChange("footerRule", e.target.value)
                        }
                        className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="all">All Pages</option>
                        <option value="last">Last Page Only</option>
                        <option value="except-last">All Except Last</option>
                      </select>
                    </div>
                    <button
                      onClick={handleRemoveFooter}
                      className="w-full text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </>
              )}

              {!headerFooterConfig?.footerImage && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center hover:border-indigo-400 transition-colors">
                  <input
                    ref={footerInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFooterUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => footerInputRef.current?.click()}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    + Upload Footer
                  </button>
                  <p className="text-xs text-gray-500 mt-1">
                    {RECOMMENDED_FOOTER_RATIO}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

HeaderFooterEditor.displayName = "HeaderFooterEditor";

export default HeaderFooterEditor;
