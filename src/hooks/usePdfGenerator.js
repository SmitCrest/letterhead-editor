import { useState, useEffect, useCallback, useRef } from "react";
import {
  generatePdfWithLetterhead,
  generatePdfWithHeaderFooter,
  createPdfBlobUrl,
} from "../utils/pdfUtils";

/**
 * Custom hook for PDF generation with optimized debouncing
 * Supports both PDF letterhead template and header/footer images
 * @param {File} letterheadFile - The letterhead PDF file (optional, if using header/footer images)
 * @param {Object} headerFooterConfig - Configuration for header/footer images (optional)
 * @param {string} content - Single HTML content string
 * @param {Object} placeholderValues - Object with placeholder values to replace
 * @param {Object} config - PDF configuration (margins, repeatHeaderFooter)
 */
export function usePdfGenerator(
  letterheadFile,
  content,
  placeholderValues = {},
  config = {},
  headerFooterConfig = null
) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);
  const timeoutRef = useRef(null);
  const previewUrlRef = useRef(null);

  // Keep ref in sync with state
  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    // Cancel previous generation if in progress
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Reset preview if no content
    const hasContent = content && content.trim() !== "";

    // Check if we have either letterhead file OR header/footer config
    const hasTemplate =
      letterheadFile ||
      (headerFooterConfig &&
        (headerFooterConfig.headerImage || headerFooterConfig.footerImage));

    if (!hasTemplate || !hasContent) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        setPreviewUrl(null);
      }
      setIsGenerating(false);
      setError(null);
      return;
    }

    // Debounce: wait 500ms before generating
    timeoutRef.current = setTimeout(async () => {
      setIsGenerating(true);
      setError(null);

      // Create new abort controller for this generation
      abortControllerRef.current = new AbortController();

      try {
        let pdfBytes;

        // Use header/footer images if available, otherwise use PDF template
        if (
          headerFooterConfig &&
          (headerFooterConfig.headerImage || headerFooterConfig.footerImage)
        ) {
          pdfBytes = await generatePdfWithHeaderFooter(
            headerFooterConfig,
            content,
            placeholderValues,
            config
          );
        } else if (letterheadFile) {
          pdfBytes = await generatePdfWithLetterhead(
            letterheadFile,
            content,
            placeholderValues,
            config
          );
        } else {
          throw new Error(
            "Please provide either a letterhead PDF or header/footer images"
          );
        }

        // Check if operation was aborted
        if (abortControllerRef.current.signal.aborted) {
          return;
        }

        const url = createPdfBlobUrl(pdfBytes);

        // Revoke old URL to prevent memory leaks
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }

        setPreviewUrl(url);
      } catch (err) {
        if (err.name === "AbortError") {
          return; // Ignore abort errors
        }
        console.error("PDF Generation Error:", err);
        setError(err.message || "An error occurred while generating the PDF");
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
          setPreviewUrl(null);
        }
      } finally {
        if (!abortControllerRef.current?.signal.aborted) {
          setIsGenerating(false);
        }
      }
    }, 500);

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [letterheadFile, headerFooterConfig, content, placeholderValues, config]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return { previewUrl, isGenerating, error };
}
