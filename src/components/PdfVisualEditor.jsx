import { memo } from "react";

const A4_ASPECT_RATIO = 595.28 / 841.89; // width / height

const PdfVisualEditor = memo(({ headerFooterConfig, contentHeight = 400 }) => {
  const headerHeight = headerFooterConfig?.headerImage
    ? headerFooterConfig.headerHeight || 100
    : 0;
  const footerHeight = headerFooterConfig?.footerImage
    ? headerFooterConfig.footerHeight || 80
    : 0;

  // Calculate container height based on content
  const containerWidth = 300;
  const containerHeight = containerWidth / A4_ASPECT_RATIO;

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <h4 className="text-xs font-semibold text-gray-700 mb-3 text-center">
        PDF Layout Preview
      </h4>
      <div
        className="mx-auto bg-white shadow-lg border-2 border-gray-300 relative overflow-hidden"
        style={{
          width: `${containerWidth}px`,
          height: `${containerHeight}px`,
        }}
      >
        {/* Header Section */}
        {headerFooterConfig?.headerImage &&
          (() => {
            const headerUrl =
              headerFooterConfig.headerImageUrl ||
              (headerFooterConfig.headerImage instanceof File
                ? URL.createObjectURL(headerFooterConfig.headerImage)
                : null);
            return headerUrl ? (
              <div
                className="absolute top-0 left-0 right-0 bg-blue-50 border-b-2 border-blue-200 flex items-center justify-center overflow-hidden"
                style={{
                  height: `${(headerHeight / 841.89) * containerHeight}px`,
                }}
              >
                <img
                  src={headerUrl}
                  alt="Header"
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1 rounded">
                  Header
                </div>
              </div>
            ) : null;
          })()}

        {/* Content Section */}
        <div
          className="absolute left-0 right-0 bg-yellow-50 border-2 border-dashed border-yellow-300 flex items-center justify-center"
          style={{
            top:
              headerHeight > 0
                ? `${(headerHeight / 841.89) * containerHeight}px`
                : "0",
            bottom:
              footerHeight > 0
                ? `${(footerHeight / 841.89) * containerHeight}px`
                : "0",
          }}
        >
          <div className="text-xs text-gray-500 text-center px-2">
            <div className="font-medium mb-1">Content Area</div>
            <div className="text-gray-400">
              Your letter content appears here
            </div>
          </div>
        </div>

        {/* Footer Section */}
        {headerFooterConfig?.footerImage &&
          (() => {
            const footerUrl =
              headerFooterConfig.footerImageUrl ||
              (headerFooterConfig.footerImage instanceof File
                ? URL.createObjectURL(headerFooterConfig.footerImage)
                : null);
            return footerUrl ? (
              <div
                className="absolute bottom-0 left-0 right-0 bg-green-50 border-t-2 border-green-200 flex items-center justify-center overflow-hidden"
                style={{
                  height: `${(footerHeight / 841.89) * containerHeight}px`,
                }}
              >
                <img
                  src={footerUrl}
                  alt="Footer"
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-1 left-1 bg-green-600 text-white text-xs px-1 rounded">
                  Footer
                </div>
              </div>
            ) : null;
          })()}

        {/* Dimensions Info */}
        <div className="absolute top-1 right-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
          A4
        </div>
      </div>
    </div>
  );
});

PdfVisualEditor.displayName = "PdfVisualEditor";

export default PdfVisualEditor;
