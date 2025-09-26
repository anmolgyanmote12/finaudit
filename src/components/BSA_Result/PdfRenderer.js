import React, { useEffect, useState, useMemo } from 'react';
import * as pdfjsLib from 'pdfjs-dist/webpack';
import './PdfRenderer.css';

const PdfRenderer = ({ pdfData }) => {
    const [pdfDocument, setPdfDocument] = useState(null);
    const [totalPages, setTotalPages] = useState(0);
    const [useEmbed, setUseEmbed] = useState(true);

    useEffect(() => {
        const loadPdf = async () => {
            try {
                if (!pdfData) return;
                const loadingTask = pdfjsLib.getDocument({ data: atob(pdfData) });
                const pdfDoc = await loadingTask.promise;
                setPdfDocument(pdfDoc);
                setTotalPages(pdfDoc.numPages);
            } catch (error) {
                console.error('Error loading PDF:', error);
            }
        };

        loadPdf();
    }, [pdfData]);

    // Memoize Blob URL (avoid re-creation)
    const pdfBlobUrl = useMemo(() => {
        if (!pdfData) return null; // Handle empty PDF case
        try {
            const binaryData = Uint8Array.from(atob(pdfData), (c) => c.charCodeAt(0));
            return URL.createObjectURL(new Blob([binaryData], { type: 'application/pdf' }));
        } catch (error) {
            console.error('Error creating Blob URL:', error);
            return null;
        }
    }, [pdfData]);

    const handleEmbedError = () => {
        console.warn('Failed to load PDF in <embed>, switching to custom rendering.');
        setUseEmbed(false);
    };

    return (
        <div className="pdf-container">
            {useEmbed && pdfBlobUrl ? (
                <embed
                    src={pdfBlobUrl}
                    type="application/pdf"
                    width="100%"
                    height="600px"
                    onError={handleEmbedError}
                    style={{ marginBottom: '20px', border: '1px solid #ccc' }}
                />
            ) : (
                <p>No PDF Available</p>
            )}
        </div>
    );
};

export default PdfRenderer;
