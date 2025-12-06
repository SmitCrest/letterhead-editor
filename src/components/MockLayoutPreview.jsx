import { memo, useMemo } from "react";

const A4_ASPECT_RATIO = 595.28 / 841.89; // width / height

// Function to remove page break markers
function removePageBreakMarkers(content) {
  if (!content) return content;

  const pageBreakPatterns = [
    /<p[^>]*>[\s\S]*?━+\s*Page\s+Break\s*━+[\s\S]*?<\/p>/gi,
    /<p[^>]*>[\s\S]*?Page\s+Break[\s\S]*?<\/p>/gi,
    /<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>/gi,
    /<p[^>]*>[\s]*<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>[\s]*<\/p>/gi,
  ];

  let cleanedContent = content;
  pageBreakPatterns.forEach((pattern) => {
    cleanedContent = cleanedContent.replace(pattern, "");
  });

  cleanedContent = cleanedContent.replace(
    /class\s*=\s*["']page-break-marker["']/gi,
    ""
  );
  cleanedContent = cleanedContent.replace(/━+\s*Page\s+Break\s*━+/gi, "");

  return cleanedContent.trim();
}

// DOM-based function to split content by page breaks (same as PDF generation)
function splitContentByPageBreaks(content) {
  if (!content || content.trim() === "") {
    return [];
  }

  try {
    // Create a hidden DOM element to parse the HTML
    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.visibility = "hidden";
    tempDiv.style.height = "0";
    tempDiv.style.overflow = "hidden";
    tempDiv.innerHTML = content;

    // Append to body temporarily (needed for some DOM operations)
    const wasInBody = tempDiv.parentNode === document.body;
    if (!wasInBody) {
      document.body.appendChild(tempDiv);
    }

    // Find all elements containing "Page Break" text
    const allElements = tempDiv.querySelectorAll("*");
    const pageBreakElements = [];

    allElements.forEach((el) => {
      const text = (el.textContent || el.innerText || "").trim();
      // Check if element contains "Page Break" text
      if (
        text === "Page Break" ||
        (text.includes("━") &&
          text.includes("Page") &&
          text.includes("Break")) ||
        text === "━━━ Page Break ━━━"
      ) {
        pageBreakElements.push(el);
      }
    });

    // Also check for elements with page-break-marker class
    const classBasedBreaks = tempDiv.querySelectorAll(".page-break-marker");
    classBasedBreaks.forEach((el) => {
      if (!pageBreakElements.includes(el)) {
        pageBreakElements.push(el);
      }
    });

    // Remove temporary element if we added it
    if (!wasInBody && tempDiv.parentNode) {
      tempDiv.parentNode.removeChild(tempDiv);
    }

    // If no page breaks found, return content as single page
    if (pageBreakElements.length === 0) {
      const cleaned = removePageBreakMarkers(content);
      return cleaned ? [cleaned] : [];
    }

    // Build a map of page break outerHTML to replace in original content
    const marker = "___PAGE_BREAK_SPLIT_MARKER___";
    let markedContent = content;

    // Collect all unique outerHTML strings from page break elements
    const pageBreakHTMLs = new Set();
    pageBreakElements.forEach((el) => {
      const outerHTML = el.outerHTML;
      if (outerHTML) {
        pageBreakHTMLs.add(outerHTML);
      }
    });

    // Replace each unique page break HTML with marker
    // Replace in reverse order of string length to avoid partial matches
    const sortedHTMLs = Array.from(pageBreakHTMLs).sort(
      (a, b) => b.length - a.length
    );

    sortedHTMLs.forEach((html) => {
      // Simple string replacement - replace all occurrences
      markedContent = markedContent.split(html).join(marker);
    });

    // Also handle cases where the HTML might be slightly different
    // Try replacing by matching the paragraph pattern with Page Break text
    const pageBreakTextPattern = /<p[^>]*>[\s\S]*?Page\s+Break[\s\S]*?<\/p>/gi;
    markedContent = markedContent.replace(pageBreakTextPattern, marker);

    // Split by the marker
    const parts = markedContent.split(marker);

    // Process each part: remove any remaining markers and clean up
    const result = parts
      .map((part) => {
        // Remove any remaining page break markers (safety check)
        const cleaned = removePageBreakMarkers(part);
        return cleaned.trim();
      })
      .filter((part) => part !== "" && part.length > 0);

    // If we have no valid parts after splitting, return original content cleaned
    if (result.length === 0) {
      const cleaned = removePageBreakMarkers(content);
      return cleaned ? [cleaned] : [];
    }

    return result;
  } catch (error) {
    console.error("DOM parsing failed in preview:", error);
    // Fall back to simple regex method
    const pageBreakPatterns = [
      /<p[^>]*>[\s\S]*?━+\s*Page\s+Break\s*━+[\s\S]*?<\/p>/gi,
      /<p[^>]*>[\s\S]*?Page\s+Break[\s\S]*?<\/p>/gi,
      /<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>/gi,
    ];

    let markedContent = content;
    const marker = "___PAGE_BREAK_MARKER___";

    pageBreakPatterns.forEach((pattern) => {
      markedContent = markedContent.replace(pattern, marker);
    });

    const parts = markedContent.split(marker);

    return parts
      .map((part) => {
        const cleaned = removePageBreakMarkers(part);
        return cleaned.trim();
      })
      .filter((part) => part !== "" && part.length > 0);
  }
}

const MockLayoutPreview = memo(
  ({ headerFooterConfig, content, onContentChange }) => {
    const headerHeight = headerFooterConfig?.headerImage
      ? headerFooterConfig.headerHeight || 100
      : 0;
    const footerHeight = headerFooterConfig?.footerImage
      ? headerFooterConfig.footerHeight || 80
      : 0;

    // Split content by page breaks
    const pageContents = useMemo(() => {
      if (!content || content.trim() === "") {
        return [""];
      }
      const pages = splitContentByPageBreaks(content);
      return pages.length > 0 ? pages : [""];
    }, [content]);

    const totalPages = pageContents.length;

    // Calculate heights as percentages
    const headerHeightPercent =
      headerHeight > 0 ? `${(headerHeight / 841.89) * 100}%` : "0";
    const footerHeightPercent =
      footerHeight > 0 ? `${(footerHeight / 841.89) * 100}%` : "0";

    const headerUrl =
      headerFooterConfig?.headerImageUrl ||
      (headerFooterConfig?.headerImage instanceof File
        ? URL.createObjectURL(headerFooterConfig.headerImage)
        : null);

    const footerUrl =
      headerFooterConfig?.footerImageUrl ||
      (headerFooterConfig?.footerImage instanceof File
        ? URL.createObjectURL(headerFooterConfig.footerImage)
        : null);

    // Determine if header/footer should show on a page
    const shouldShowHeader = (pageIndex, totalPages) => {
      if (!headerFooterConfig?.headerImage) return false;
      const rule = headerFooterConfig.headerRule || "all";
      const isFirstPage = pageIndex === 0;
      const isLastPage = pageIndex === totalPages - 1;

      switch (rule) {
        case "first":
          return isFirstPage;
        case "except-first":
          return !isFirstPage;
        case "all":
        default:
          return true;
      }
    };

    const shouldShowFooter = (pageIndex, totalPages) => {
      if (!headerFooterConfig?.footerImage) return false;
      const rule = headerFooterConfig.footerRule || "all";
      const isFirstPage = pageIndex === 0;
      const isLastPage = pageIndex === totalPages - 1;

      switch (rule) {
        case "last":
          return isLastPage;
        case "except-last":
          return !isLastPage;
        case "all":
        default:
          return true;
      }
    };

    // Render a single page preview
    const renderPage = (pageContent, pageIndex) => {
      const showHeader = shouldShowHeader(pageIndex, totalPages);
      const showFooter = shouldShowFooter(pageIndex, totalPages);

      return (
        <div
          key={pageIndex}
          className="flex flex-col bg-white border-2 border-gray-400 rounded overflow-hidden shadow-lg"
          style={{
            aspectRatio: "210/297",
            width: "100%",
            maxWidth: "280px",
            minHeight: "200px",
          }}
        >
          {/* Header Section */}
          {showHeader && headerUrl && (
            <div
              className="flex-shrink-0 bg-blue-50 border-b-2 border-blue-300 flex items-center justify-center overflow-hidden relative"
              style={{
                height: headerHeightPercent,
                minHeight: headerHeight > 0 ? "35px" : "0",
                maxHeight: "30%",
              }}
            >
              <img
                src={headerUrl}
                alt="Header"
                className="w-full h-full object-contain"
              />
              <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1 py-0.5 rounded font-medium shadow-sm">
                Header
              </div>
            </div>
          )}

          {/* Content Section */}
          <div className="flex-1 min-h-0 bg-yellow-50 border-x-2 border-dashed border-yellow-400 relative overflow-hidden">
            <div className="absolute inset-0 p-2 overflow-y-auto">
              {pageContent && pageContent.trim() ? (
                <div
                  className="text-xs text-gray-800 leading-relaxed"
                  style={{
                    fontFamily: "system-ui, -apple-system, sans-serif",
                  }}
                >
                  <div
                    dangerouslySetInnerHTML={{
                      __html: pageContent
                        .replace(/<p>/g, '<p style="margin: 0.3em 0;">')
                        .replace(
                          /<h1>/g,
                          '<h1 style="font-size: 1.2em; margin: 0.5em 0; font-weight: bold;">'
                        )
                        .replace(
                          /<h2>/g,
                          '<h2 style="font-size: 1.1em; margin: 0.5em 0; font-weight: bold;">'
                        )
                        .replace(
                          /<h3>/g,
                          '<h3 style="font-size: 1em; margin: 0.4em 0; font-weight: bold;">'
                        )
                        .replace(
                          /<ul>/g,
                          '<ul style="margin: 0.3em 0; padding-left: 1em;">'
                        )
                        .replace(
                          /<ol>/g,
                          '<ol style="margin: 0.3em 0; padding-left: 1em;">'
                        ),
                    }}
                  />
                </div>
              ) : (
                <div className="text-center text-gray-400 text-xs mt-4">
                  {pageIndex === 0
                    ? "Content area - Start typing in the editor"
                    : "Page break - Continue content here"}
                </div>
              )}
            </div>
            <div className="absolute top-1 left-1 bg-yellow-600 text-white text-xs px-1 py-0.5 rounded font-medium shadow-sm z-10">
              Content
            </div>
            {/* Page number badge */}
            <div className="absolute top-1 right-1 bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded font-medium shadow-sm">
              Page {pageIndex + 1}
            </div>
          </div>

          {/* Footer Section */}
          {showFooter && footerUrl && (
            <div
              className="flex-shrink-0 bg-green-50 border-t-2 border-green-300 flex items-center justify-center overflow-hidden relative"
              style={{
                height: footerHeightPercent,
                minHeight: footerHeight > 0 ? "25px" : "0",
                maxHeight: "25%",
              }}
            >
              <img
                src={footerUrl}
                alt="Footer"
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-1 left-1 bg-green-600 text-white text-xs px-1 py-0.5 rounded font-medium shadow-sm">
                Footer
              </div>
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="h-full w-full flex flex-col">
        {/* Page count indicator */}
        {totalPages > 1 && (
          <div className="flex-shrink-0 px-2 pt-2 pb-1 text-center">
            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
              {totalPages} {totalPages === 1 ? "page" : "pages"} - Scroll to
              view all
            </span>
          </div>
        )}

        {/* Scrollable pages container */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2 pb-2">
          <div className="flex flex-col items-center gap-3">
            {pageContents.map((pageContent, index) =>
              renderPage(pageContent, index)
            )}
          </div>
        </div>
      </div>
    );
  }
);

MockLayoutPreview.displayName = "MockLayoutPreview";

export default MockLayoutPreview;
