import { PDFDocument } from "pdf-lib";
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
 * Generates a PDF with letterhead overlay for multiple pages
 * @param {File} letterheadFile - The letterhead PDF file
 * @param {string[]} pages - Array of HTML content for each page
 * @param {Object} placeholderValues - Object with placeholder values to replace
 * @returns {Promise<Uint8Array>} PDF bytes
 */
export async function generatePdfWithLetterhead(
  letterheadFile,
  pages,
  placeholderValues = {}
) {
  // Load letterhead
  const letterheadArrayBuffer = await letterheadFile.arrayBuffer();
  const letterheadPdf = await PDFDocument.load(letterheadArrayBuffer);

  if (letterheadPdf.getPageCount() !== 1) {
    throw new Error("Please upload a single-page PDF letterhead");
  }

  const letterheadPage = letterheadPdf.getPage(0);
  const { width, height } = letterheadPage.getSize();

  // Filter out empty pages
  const nonEmptyPages = pages.filter((page) => page.trim() !== "");

  if (nonEmptyPages.length === 0) {
    throw new Error("No content to generate PDF");
  }

  const finalPdf = await PDFDocument.create();

  // Process each page separately
  for (let pageIndex = 0; pageIndex < nonEmptyPages.length; pageIndex++) {
    let pageContent = nonEmptyPages[pageIndex];

    // Replace placeholders with actual values
    pageContent = replacePlaceholders(pageContent, placeholderValues);

    // Convert HTML to PDF content for this page
    const html = `<div style="font-family: Roboto; font-size: 12pt; line-height: 1.6;">${pageContent}</div>`;
    const pdfContent = htmlToPdfmake(html);

    const docDefinition = {
      pageSize: { width, height },
      pageMargins: [60, 140, 60, 100],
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

    // Embed the content PDF once to get all pages
    const embeddedPdf = await finalPdf.embedPdf(contentPdfBytes);

    // For each page in the content PDF, add letterhead background and overlay content
    for (let i = 0; i < contentPageCount; i++) {
      // Add letterhead background
      const [letterheadPageCopy] = await finalPdf.copyPages(letterheadPdf, [0]);
      finalPdf.addPage(letterheadPageCopy);

      // Get the page we just added
      const currentPage = finalPdf.getPage(finalPdf.getPageCount() - 1);

      // Overlay content on the letterhead - embeddedPdf is an array of pages
      if (embeddedPdf && Array.isArray(embeddedPdf) && embeddedPdf[i]) {
        currentPage.drawPage(embeddedPdf[i], {
          x: 0,
          y: 0,
          width: currentPage.getWidth(),
          height: currentPage.getHeight(),
        });
      } else {
        throw new Error(`Failed to embed page ${i + 1} of content PDF`);
      }
    }
  }

  return await finalPdf.save();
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
