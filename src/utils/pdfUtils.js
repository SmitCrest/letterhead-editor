import { PDFDocument, rgb } from "pdf-lib";
import htmlToPdfmake from "html-to-pdfmake";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { replacePlaceholders } from "./placeholders";

// Initialize pdfMake fonts - handle different module structures in dev vs production
// This fixes the issue where fonts are not recognized in production builds with Vite
// The vfs_fonts module structure can differ between development and production
if (pdfFonts) {
  // Try different possible structures
  if (pdfFonts.pdfMake?.vfs) {
    // Development structure
    pdfMake.vfs = pdfFonts.pdfMake.vfs;
  } else if (pdfFonts.default) {
    // Production build with default export
    pdfMake.vfs = pdfFonts.default;
  } else if (pdfFonts.vfs) {
    // Direct vfs property
    pdfMake.vfs = pdfFonts.vfs;
  } else {
    // pdfFonts itself is the vfs object (most common in production)
    pdfMake.vfs = pdfFonts;
  }
}

/**
 * Removes page break markers from content
 * @param {string} content - HTML content with page break markers
 * @returns {string} Content without page break markers
 */
function removePageBreakMarkers(content) {
  if (!content) return content;

  // Quill generates page breaks as paragraphs with "Page Break" text
  // Pattern: <p[^>]*>...Page Break...</p>
  // We need to match paragraphs containing the page break text
  const pageBreakPatterns = [
    // Paragraph containing "━━━ Page Break ━━━" or "Page Break" text
    /<p[^>]*>[\s\S]*?━+\s*Page\s+Break\s*━+[\s\S]*?<\/p>/gi,
    /<p[^>]*>[\s\S]*?Page\s+Break[\s\S]*?<\/p>/gi,
    // Also check for div with page-break-marker class (in case it's preserved)
    /<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>/gi,
    /<p[^>]*>[\s]*<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>[\s]*<\/p>/gi,
  ];

  let cleanedContent = content;
  pageBreakPatterns.forEach((pattern) => {
    cleanedContent = cleanedContent.replace(pattern, "");
  });

  // Also clean up any orphaned page-break-marker class references
  cleanedContent = cleanedContent.replace(
    /class\s*=\s*["']page-break-marker["']/gi,
    ""
  );

  // Remove any remaining "━━━ Page Break ━━━" text that might be left
  cleanedContent = cleanedContent.replace(/━+\s*Page\s+Break\s*━+/gi, "");

  return cleanedContent.trim();
}

/**
 * Splits content by page break markers using DOM manipulation (more reliable)
 * @param {string} content - HTML content with page break markers
 * @returns {string[]} Array of page content without markers
 */
function splitContentByPageBreaksDOM(content) {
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
      // Check if element contains "Page Break" text (exact match or with dashes)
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

    console.log("Found", pageBreakElements.length, "page break elements");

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

    console.log("After marking, content length:", markedContent.length);
    const markerCount = (markedContent.match(new RegExp(marker, "g")) || [])
      .length;
    console.log("Marker count:", markerCount);

    // Split by the marker
    const parts = markedContent.split(marker);
    console.log("Parts after split:", parts.length);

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

    console.log("Split result:", result.length, "pages");
    result.forEach((page, idx) => {
      console.log(`Page ${idx + 1} length:`, page.length);
    });

    return result;
  } catch (error) {
    console.error("DOM parsing failed:", error);
    // Fall back to regex method
    return splitContentByPageBreaksRegex(content);
  }
}

/**
 * Splits content by page break markers using regex (fallback method)
 * @param {string} content - HTML content with page break markers
 * @returns {string[]} Array of page content without markers
 */
function splitContentByPageBreaksRegex(content) {
  if (!content || content.trim() === "") {
    return [];
  }

  // Quill generates page breaks as paragraphs with "Page Break" text
  const pageBreakPatterns = [
    // Paragraph with "━━━ Page Break ━━━" text
    /<p[^>]*>[\s\S]*?━+\s*Page\s+Break\s*━+[\s\S]*?<\/p>/gi,
    // Paragraph with just "Page Break" text
    /<p[^>]*>[\s\S]*?Page\s+Break[\s\S]*?<\/p>/gi,
    // Fallback: div with page-break-marker class
    /<div[^>]*class\s*=\s*["']page-break-marker["'][^>]*>[\s\S]*?<\/div>/gi,
  ];

  // Try to find page breaks using any of the patterns
  let hasPageBreaks = false;
  let splitPattern = null;

  for (const pattern of pageBreakPatterns) {
    const testPattern = new RegExp(pattern.source, pattern.flags);
    testPattern.lastIndex = 0;
    if (testPattern.test(content)) {
      hasPageBreaks = true;
      splitPattern = pattern;
      break;
    }
  }

  if (!hasPageBreaks) {
    const cleaned = removePageBreakMarkers(content);
    return cleaned ? [cleaned] : [];
  }

  // Split by page breaks
  const finalPattern = new RegExp(splitPattern.source, splitPattern.flags);
  finalPattern.lastIndex = 0;
  const parts = content.split(finalPattern);

  // Process each part
  const result = parts
    .map((part) => removePageBreakMarkers(part).trim())
    .filter((part) => part !== "" && part.length > 0);

  return result.length > 0 ? result : [removePageBreakMarkers(content).trim()];
}

/**
 * Splits content by page break markers and removes the markers
 * @param {string} content - HTML content with page break markers
 * @returns {string[]} Array of page content without markers
 */
function splitContentByPageBreaks(content) {
  // Try DOM-based approach first (more reliable), fall back to regex
  if (typeof document !== "undefined") {
    return splitContentByPageBreaksDOM(content);
  } else {
    return splitContentByPageBreaksRegex(content);
  }
}

/**
 * Generates a PDF with letterhead overlay for multiple pages
 * @param {File} letterheadFile - The letterhead PDF file
 * @param {string} content - Single HTML content string (will be split by page breaks)
 * @param {Object} placeholderValues - Object with placeholder values to replace
 * @param {Object} config - PDF configuration (margins, repeatHeaderFooter)
 * @returns {Promise<Uint8Array>} PDF bytes
 */
export async function generatePdfWithLetterhead(
  letterheadFile,
  content,
  placeholderValues = {},
  config = {
    margins: { top: 140, right: 60, bottom: 100, left: 60 },
    repeatHeaderFooter: true,
  }
) {
  // Load letterhead
  const letterheadArrayBuffer = await letterheadFile.arrayBuffer();
  const letterheadPdf = await PDFDocument.load(letterheadArrayBuffer);

  if (letterheadPdf.getPageCount() !== 1) {
    throw new Error("Please upload a single-page PDF letterhead");
  }

  const letterheadPage = letterheadPdf.getPage(0);
  const { width, height } = letterheadPage.getSize();

  // Split content by page breaks
  const pageContents = splitContentByPageBreaks(content);

  console.log("Original content length:", content.length);
  console.log("Total pages after split:", pageContents.length);
  pageContents.forEach((page, idx) => {
    console.log(`Page ${idx + 1} length:`, page.length);
    console.log(`Page ${idx + 1} preview:`, page.substring(0, 150) + "...");
  });

  if (pageContents.length === 0) {
    throw new Error("No content to generate PDF");
  }

  const finalPdf = await PDFDocument.create();

  // Process each page separately - each item in pageContents becomes a separate page
  for (let pageIndex = 0; pageIndex < pageContents.length; pageIndex++) {
    console.log(`Processing page ${pageIndex + 1} of ${pageContents.length}`);
    let pageContent = pageContents[pageIndex];

    // First, remove any page break markers that might still be present
    pageContent = removePageBreakMarkers(pageContent);

    // Replace placeholders with actual values
    pageContent = replacePlaceholders(pageContent, placeholderValues);

    // Final cleanup - remove any page break markers again (in case placeholders contained them)
    pageContent = removePageBreakMarkers(pageContent);

    // Convert HTML to PDF content for this page
    const html = `<div style="font-family: Roboto; font-size: 12pt; line-height: 1.6;">${pageContent}</div>`;
    const pdfContent = htmlToPdfmake(html);

    // Determine which margins to use:
    // - First page: always use config.margins
    // - Other pages with repeatHeaderFooter: use config.margins
    // - Other pages without repeatHeaderFooter: use config.otherPagesMargins (or fallback to config.margins)
    const isFirstPage = pageIndex === 0;
    const useOtherPagesMargins =
      !isFirstPage && !config.repeatHeaderFooter && config.otherPagesMargins;
    const marginsToUse = useOtherPagesMargins
      ? config.otherPagesMargins
      : config.margins;

    // Use configured margins
    const margins = [
      marginsToUse.left || 60,
      marginsToUse.top || 140,
      marginsToUse.right || 60,
      marginsToUse.bottom || 100,
    ];

    const docDefinition = {
      pageSize: { width, height },
      pageMargins: margins,
      content: pdfContent,
      defaultStyle: { font: "Roboto" },
    };

    // Generate content PDF for this page
    const pdfDoc = pdfMake.createPdf(docDefinition);
    const contentPdfBytes = await new Promise((resolve) => {
      pdfDoc.getBuffer((buffer) => resolve(buffer));
    });

    const contentPdf = await PDFDocument.load(contentPdfBytes);
    const contentPageCount = contentPdf.getPageCount();

    // Check if content is too long (more than 1 page without page breaks)
    // This is a sign that the user should use page breaks
    if (contentPageCount > 1 && pageContents.length === 1) {
      throw new Error(
        "CONTENT_TOO_LONG: The content is too long and spans multiple pages. Please use page breaks to split the content into separate pages."
      );
    }

    // Embed the content PDF once to get all pages
    let embeddedPdf;
    try {
      embeddedPdf = await finalPdf.embedPdf(contentPdfBytes);
    } catch (embedError) {
      // If embedding fails, it's likely because content is too long
      if (pageContents.length === 1) {
        throw new Error(
          "CONTENT_TOO_LONG: The content is too long and cannot be embedded. Please use page breaks to split the content into separate pages."
        );
      } else {
        throw new Error(
          `Failed to embed content PDF: ${embedError.message}. Please try splitting the content into smaller sections using page breaks.`
        );
      }
    }

    // Verify embeddedPdf structure
    if (!embeddedPdf) {
      throw new Error(
        "CONTENT_TOO_LONG: Failed to process content. Please use page breaks to split the content into separate pages."
      );
    }

    // For each page in the content PDF, add letterhead background and overlay content
    for (let i = 0; i < contentPageCount; i++) {
      // Determine if we should add letterhead:
      // - Always on first page of first content section
      // - On first page of subsequent sections if repeatHeaderFooter is enabled
      const shouldAddLetterhead =
        (pageIndex === 0 && i === 0) || // First page of first section
        (pageIndex > 0 && i === 0 && config.repeatHeaderFooter) || // First page of subsequent sections if enabled
        (i > 0 && config.repeatHeaderFooter); // Subsequent pages if enabled

      if (shouldAddLetterhead) {
        const [letterheadPageCopy] = await finalPdf.copyPages(letterheadPdf, [
          0,
        ]);
        finalPdf.addPage(letterheadPageCopy);
      } else {
        // Add blank page without letterhead
        finalPdf.addPage([width, height]);
      }

      // Get the page we just added
      const currentPage = finalPdf.getPage(finalPdf.getPageCount() - 1);

      // Overlay content on the page - embeddedPdf is an array of pages
      try {
        if (embeddedPdf && Array.isArray(embeddedPdf) && embeddedPdf[i]) {
          currentPage.drawPage(embeddedPdf[i], {
            x: 0,
            y: 0,
            width: currentPage.getWidth(),
            height: currentPage.getHeight(),
          });
        } else {
          // If we can't access the page, content is likely too long
          if (pageContents.length === 1) {
            throw new Error(
              "CONTENT_TOO_LONG: The content is too long and spans multiple pages. Please use page breaks to split the content into separate pages."
            );
          } else {
            throw new Error(
              `Failed to embed page ${
                i + 1
              } of content PDF. Please try splitting the content into smaller sections using page breaks.`
            );
          }
        }
      } catch (drawError) {
        // If drawing fails, provide helpful error message
        if (pageContents.length === 1) {
          throw new Error(
            "CONTENT_TOO_LONG: The content is too long and cannot be drawn on the PDF. Please use page breaks to split the content into separate pages."
          );
        } else {
          throw new Error(
            `Failed to draw page ${i + 1} of content PDF: ${
              drawError.message
            }. Please try splitting the content into smaller sections using page breaks.`
          );
        }
      }
    }
  }

  return await finalPdf.save();
}

/**
 * Generates a PDF with header/footer images for multiple pages
 * @param {Object} headerFooterConfig - Configuration object with header/footer images and settings
 * @param {string} content - Single HTML content string (will be split by page breaks)
 * @param {Object} placeholderValues - Object with placeholder values to replace
 * @param {Object} config - PDF configuration (margins, etc.)
 * @returns {Promise<Uint8Array>} PDF bytes
 */
export async function generatePdfWithHeaderFooter(
  headerFooterConfig,
  content,
  placeholderValues = {},
  config = {
    margins: { top: 140, right: 60, bottom: 100, left: 60 },
  }
) {
  // A4 dimensions in points
  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;

  // Split content by page breaks
  const pageContents = splitContentByPageBreaks(content);

  if (pageContents.length === 0) {
    throw new Error("No content to generate PDF");
  }

  const finalPdf = await PDFDocument.create();
  const totalPages = pageContents.length;

  // Load header and footer images if they exist
  let headerImage = null;
  let footerImage = null;

  if (headerFooterConfig?.headerImage) {
    try {
      const headerArrayBuffer =
        await headerFooterConfig.headerImage.arrayBuffer();
      const headerBytes = new Uint8Array(headerArrayBuffer);
      // Try PNG first, then JPEG
      try {
        headerImage = await finalPdf.embedPng(headerBytes);
      } catch {
        headerImage = await finalPdf.embedJpg(headerBytes);
      }
    } catch (error) {
      console.warn("Failed to embed header image:", error);
    }
  }

  if (headerFooterConfig?.footerImage) {
    try {
      const footerArrayBuffer =
        await headerFooterConfig.footerImage.arrayBuffer();
      const footerBytes = new Uint8Array(footerArrayBuffer);
      // Try JPEG first, then PNG
      try {
        footerImage = await finalPdf.embedJpg(footerBytes);
      } catch {
        footerImage = await finalPdf.embedPng(footerBytes);
      }
    } catch (error) {
      console.warn("Failed to embed footer image:", error);
    }
  }

  // Process each page separately
  for (let pageIndex = 0; pageIndex < pageContents.length; pageIndex++) {
    const isFirstPage = pageIndex === 0;
    const isLastPage = pageIndex === totalPages - 1;

    let pageContent = pageContents[pageIndex];

    // Remove page break markers
    pageContent = removePageBreakMarkers(pageContent);

    // Replace placeholders
    pageContent = replacePlaceholders(pageContent, placeholderValues);

    // Final cleanup
    pageContent = removePageBreakMarkers(pageContent);

    // Determine if header/footer should be shown on this page
    const showHeader =
      headerImage &&
      shouldShowHeader(
        headerFooterConfig.headerRule || "all",
        isFirstPage,
        isLastPage,
        totalPages
      );

    const showFooter =
      footerImage &&
      shouldShowFooter(
        headerFooterConfig.footerRule || "all",
        isFirstPage,
        isLastPage,
        totalPages
      );

    // Calculate header/footer heights for this page
    const headerHeight = showHeader
      ? headerFooterConfig.headerHeight || 100
      : 0;
    const footerHeight = showFooter ? headerFooterConfig.footerHeight || 80 : 0;

    // Calculate content area dimensions
    const contentAreaHeight = A4_HEIGHT - headerHeight - footerHeight;
    const contentAreaWidth = A4_WIDTH;

    // Use base margins for content area
    const adjustedMargins = {
      top: config.margins?.top || 60,
      right: config.margins?.right || 60,
      bottom: config.margins?.bottom || 60,
      left: config.margins?.left || 60,
    };

    // Convert HTML to PDF content
    const html = `<div style="font-family: Roboto; font-size: 12pt; line-height: 1.6;">${pageContent}</div>`;
    const pdfContent = htmlToPdfmake(html);

    const margins = [
      adjustedMargins.left,
      adjustedMargins.top,
      adjustedMargins.right,
      adjustedMargins.bottom,
    ];

    // Generate content PDF sized to content area
    const docDefinition = {
      pageSize: { width: contentAreaWidth, height: contentAreaHeight },
      pageMargins: margins,
      content: pdfContent,
      defaultStyle: { font: "Roboto" },
    };

    // Generate content PDF for this page
    const pdfDoc = pdfMake.createPdf(docDefinition);
    const contentPdfBytes = await new Promise((resolve) => {
      pdfDoc.getBuffer((buffer) => resolve(buffer));
    });

    const contentPdf = await PDFDocument.load(contentPdfBytes);
    const contentPageCount = contentPdf.getPageCount();

    // Check if content is too long
    if (contentPageCount > 1 && pageContents.length === 1) {
      throw new Error(
        "CONTENT_TOO_LONG: The content is too long and spans multiple pages. Please use page breaks to split the content into separate pages."
      );
    }

    // Embed the content PDF
    let embeddedPdf;
    try {
      embeddedPdf = await finalPdf.embedPdf(contentPdfBytes);
    } catch (embedError) {
      if (pageContents.length === 1) {
        throw new Error(
          "CONTENT_TOO_LONG: The content is too long and cannot be embedded. Please use page breaks to split the content into separate pages."
        );
      } else {
        throw new Error(
          `Failed to embed content PDF: ${embedError.message}. Please try splitting the content into smaller sections using page breaks.`
        );
      }
    }

    // For each page in the content PDF, add header/footer and overlay content
    for (let i = 0; i < contentPageCount; i++) {
      // Create new page
      const page = finalPdf.addPage([A4_WIDTH, A4_HEIGHT]);

      // Calculate header and footer heights for this page
      const pageHeaderHeight =
        showHeader && headerImage ? headerFooterConfig.headerHeight || 100 : 0;
      const pageFooterHeight =
        showFooter && footerImage ? headerFooterConfig.footerHeight || 80 : 0;

      // Draw header first (as background layer)
      if (showHeader && headerImage) {
        const headerWidth = A4_WIDTH;
        const headerDisplayHeight = pageHeaderHeight;

        // Get image dimensions
        const headerImgWidth = headerImage.width;
        const headerImgHeight = headerImage.height;

        // Calculate scale to fit width
        const scale = headerWidth / headerImgWidth;
        const scaledHeight = headerImgHeight * scale;

        // Use the display height if it's smaller, otherwise use scaled height
        const finalHeight = Math.min(headerDisplayHeight, scaledHeight);
        const finalWidth = (finalHeight / headerImgHeight) * headerImgWidth;

        page.drawImage(headerImage, {
          x: 0,
          y: A4_HEIGHT - finalHeight,
          width: finalWidth,
          height: finalHeight,
        });
      }

      // Draw content in the content area (between header and footer)
      // Draw content first, then footer will be drawn on top to ensure visibility
      try {
        if (embeddedPdf && Array.isArray(embeddedPdf) && embeddedPdf[i]) {
          // Calculate content area dimensions
          const contentAreaHeight =
            A4_HEIGHT - pageHeaderHeight - pageFooterHeight;

          // Draw the content PDF in the content area
          // Position it starting from footerHeight so it doesn't cover the footer space
          page.drawPage(embeddedPdf[i], {
            x: 0,
            y: pageFooterHeight,
            width: A4_WIDTH,
            height: contentAreaHeight,
          });
        } else {
          if (pageContents.length === 1) {
            throw new Error(
              "CONTENT_TOO_LONG: The content is too long and spans multiple pages. Please use page breaks to split the content into separate pages."
            );
          } else {
            throw new Error(
              `Failed to embed page ${
                i + 1
              } of content PDF. Please try splitting the content into smaller sections using page breaks.`
            );
          }
        }
      } catch (drawError) {
        if (pageContents.length === 1) {
          throw new Error(
            "CONTENT_TOO_LONG: The content is too long and cannot be drawn on the PDF. Please use page breaks to split the content into separate pages."
          );
        } else {
          throw new Error(
            `Failed to draw page ${i + 1} of content PDF: ${
              drawError.message
            }. Please try splitting the content into smaller sections using page breaks.`
          );
        }
      }

      // Draw footer AFTER content so it appears on top (at the bottom of the page)
      // First draw a white rectangle to ensure footer area is clear, then draw footer image
      const shouldDrawFooter = showFooter && footerImage;
      if (shouldDrawFooter) {
        const footerWidth = A4_WIDTH;
        const footerDisplayHeight = pageFooterHeight;

        // Get image dimensions
        const footerImgWidth = footerImage.width;
        const footerImgHeight = footerImage.height;

        // Calculate scale to fit width
        const scale = footerWidth / footerImgWidth;
        const scaledHeight = footerImgHeight * scale;

        // Use the display height if it's smaller, otherwise use scaled height
        const finalHeight = Math.min(footerDisplayHeight, scaledHeight);
        const finalWidth = (finalHeight / footerImgHeight) * footerImgWidth;

        // Draw white background rectangle first to clear any content that might have covered it
        page.drawRectangle({
          x: 0,
          y: 0,
          width: A4_WIDTH,
          height: finalHeight,
          color: rgb(1, 1, 1), // White background
        });

        // Draw footer image on top of the white background
        page.drawImage(footerImage, {
          x: 0,
          y: 0,
          width: finalWidth,
          height: finalHeight,
        });
      }
    }
  }

  return await finalPdf.save();
}

/**
 * Determines if header should be shown on a page based on rules
 */
function shouldShowHeader(rule, isFirstPage, isLastPage, totalPages) {
  switch (rule) {
    case "first":
      return isFirstPage;
    case "except-first":
      return !isFirstPage;
    case "all":
    default:
      return true;
  }
}

/**
 * Determines if footer should be shown on a page based on rules
 */
function shouldShowFooter(rule, isFirstPage, isLastPage, totalPages) {
  switch (rule) {
    case "last":
      return isLastPage;
    case "except-last":
      return !isLastPage;
    case "all":
    default:
      return true;
  }
}

/**
 * Creates a blob URL from PDF bytes
 * @param {Uint8Array} pdfBytes - PDF bytes
 * @returns {string} Blob URL
 */
export function createPdfBlobUrl(pdfBytes) {
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  return URL.createObjectURL(blob);
}
