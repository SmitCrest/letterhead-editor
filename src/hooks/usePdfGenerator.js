import { useState, useEffect, useCallback, useRef } from "react";
import { generatePdfWithLetterhead, createPdfBlobUrl } from "../utils/pdfUtils";

/**
 * Custom hook for PDF generation with optimized debouncing
 * @param {File} letterheadFile - The letterhead PDF file
 * @param {string} content - Single HTML content string
 * @param {Object} placeholderValues - Object with placeholder values to replace
 * @param {Object} config - PDF configuration (margins, repeatHeaderFooter)
 */
export function usePdfGenerator(
  letterheadFile,
  content,
  placeholderValues = {},
  config = {}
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

    // Reset preview if no content or file
    const hasContent = content && content.trim() !== "";
    if (!letterheadFile || !hasContent) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        setPreviewUrl(null);
      }
      setIsGenerating(false);
      setError(null);
      return;
    }

    // Debounce: wait 500ms before generating (reduced from 800ms)
    timeoutRef.current = setTimeout(async () => {
      setIsGenerating(true);
      setError(null);

      // Create new abort controller for this generation
      abortControllerRef.current = new AbortController();

      try {
        const pdfBytes = await generatePdfWithLetterhead(
          letterheadFile,
          content,
          placeholderValues,
          config
        );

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
  }, [letterheadFile, content, placeholderValues, config]);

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
