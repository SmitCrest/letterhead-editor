import { memo, useCallback, useState, useMemo } from "react";

const PdfConfig = memo(({ config, onConfigChange, headerFooterConfig }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Calculate which pages will have headers/footers based on rules
  const pageConfig = useMemo(() => {
    const headerRule = headerFooterConfig?.headerRule || "all";
    const footerRule = headerFooterConfig?.footerRule || "all";
    const hasHeader = !!headerFooterConfig?.headerImage;
    const hasFooter = !!headerFooterConfig?.footerImage;

    // Determine what pages have header/footer
    const firstPageHasHeader =
      hasHeader && (headerRule === "all" || headerRule === "first");
    const firstPageHasFooter =
      hasFooter && (footerRule === "all" || footerRule === "except-last");
    const otherPagesHaveHeader =
      hasHeader && (headerRule === "all" || headerRule === "except-first");
    const otherPagesHaveFooter =
      hasFooter && (footerRule === "all" || footerRule === "except-last");
    const lastPageHasHeader =
      hasHeader && (headerRule === "all" || headerRule === "except-first");
    const lastPageHasFooter =
      hasFooter && (footerRule === "all" || footerRule === "last");

    // Check if header/footer applies to ALL pages (same for all)
    const headerOnAllPages = hasHeader && headerRule === "all";
    const footerOnAllPages = hasFooter && footerRule === "all";

    // If header/footer is NOT on all pages, we need separate config for other pages
    const needsOtherPagesConfig =
      (hasHeader && !headerOnAllPages) || (hasFooter && !footerOnAllPages);

    return {
      // What pages have what
      firstPage: {
        hasHeader: firstPageHasHeader,
        hasFooter: firstPageHasFooter,
      },
      otherPages: {
        hasHeader: otherPagesHaveHeader,
        hasFooter: otherPagesHaveFooter,
      },
      lastPage: {
        hasHeader: lastPageHasHeader,
        hasFooter: lastPageHasFooter,
      },
      // Whether we need separate "other pages" configuration
      needsOtherPagesConfig,
      // Whether repeat makes sense (only when both are on all pages)
      canRepeatHeader: headerOnAllPages,
      canRepeatFooter: footerOnAllPages,
      // Helper flags
      headerOnAllPages,
      footerOnAllPages,
      // Whether margins differ between first and other pages
      topMarginDiffers: firstPageHasHeader !== otherPagesHaveHeader,
      bottomMarginDiffers: firstPageHasFooter !== otherPagesHaveFooter,
    };
  }, [headerFooterConfig]);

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
              {pageConfig.headerOnAllPages && pageConfig.footerOnAllPages
                ? "Page Margins (points)"
                : "First Page Margins (points)"}
              {pageConfig.firstPage.hasHeader && (
                <span className="ml-1 text-xs text-green-600 font-normal">
                  (has header)
                </span>
              )}
              {pageConfig.firstPage.hasFooter && (
                <span className="ml-1 text-xs text-green-600 font-normal">
                  (has footer)
                </span>
              )}
            </label>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Top
                  {!pageConfig.firstPage.hasHeader &&
                    headerFooterConfig?.headerImage && (
                      <span className="text-blue-600 ml-1">
                        (no header - can adjust)
                      </span>
                    )}
                  {pageConfig.firstPage.hasHeader && (
                    <span className="text-gray-400 ml-1">(header present)</span>
                  )}
                </label>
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
                  {!pageConfig.firstPage.hasFooter &&
                    headerFooterConfig?.footerImage && (
                      <span className="text-blue-600 ml-1">
                        (no footer - can adjust)
                      </span>
                    )}
                  {pageConfig.firstPage.hasFooter && (
                    <span className="text-gray-400 ml-1">(footer present)</span>
                  )}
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

          {/* Other Pages Margins - Show when header/footer is NOT on all pages */}
          {pageConfig.needsOtherPagesConfig && (
            <div className="pt-2 border-t border-gray-200">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Other Pages Margins (points)
                <span className="ml-1 text-xs text-gray-500 font-normal">
                  (
                  {pageConfig.otherPages.hasHeader &&
                  pageConfig.otherPages.hasFooter
                    ? "subsequent pages (with header/footer)"
                    : pageConfig.otherPages.hasHeader
                    ? "subsequent pages (with header, no footer)"
                    : pageConfig.otherPages.hasFooter
                    ? "subsequent pages (no header, with footer)"
                    : "subsequent pages (no header/footer)"}
                  )
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">
                    Top
                    {!pageConfig.otherPages.hasHeader &&
                      headerFooterConfig?.headerImage && (
                        <span className="text-blue-600 ml-1">
                          (no header - different from first)
                        </span>
                      )}
                    {pageConfig.otherPages.hasHeader && (
                      <span className="text-gray-400 ml-1">
                        (header present)
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={config.otherPagesMargins?.top ?? config.margins.top}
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
                    {!pageConfig.otherPages.hasFooter &&
                      headerFooterConfig?.footerImage && (
                        <span className="text-blue-600 ml-1">
                          (no footer - different from first)
                        </span>
                      )}
                    {pageConfig.otherPages.hasFooter && (
                      <span className="text-gray-400 ml-1">
                        (footer present)
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      config.otherPagesMargins?.bottom ?? config.margins.bottom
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

          {/* Show info when header/footer doesn't apply to all pages */}
          {pageConfig.needsOtherPagesConfig && (
            <div className="pt-2 border-t border-gray-200">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
                <p className="text-xs text-blue-800">
                  <strong>Info:</strong> Header and/or footer apply differently
                  to first and other pages.
                  {pageConfig.topMarginDiffers && (
                    <span className="block mt-1">
                      • Top margin differs: First page{" "}
                      {pageConfig.firstPage.hasHeader ? "has" : "has no"}{" "}
                      header, other pages{" "}
                      {pageConfig.otherPages.hasHeader ? "have" : "have no"}{" "}
                      header
                    </span>
                  )}
                  {pageConfig.bottomMarginDiffers && (
                    <span className="block mt-1">
                      • Bottom margin differs: First page{" "}
                      {pageConfig.firstPage.hasFooter ? "has" : "has no"}{" "}
                      footer, other pages{" "}
                      {pageConfig.otherPages.hasFooter ? "have" : "have no"}{" "}
                      footer
                    </span>
                  )}
                  <span className="block mt-2 font-medium">
                    Adjust margins above for pages without header/footer.
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

PdfConfig.displayName = "PdfConfig";

export default PdfConfig;
