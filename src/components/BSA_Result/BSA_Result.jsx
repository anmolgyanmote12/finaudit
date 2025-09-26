import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './BSA_Result.css';
import { FaFilter, FaFileAlt } from "react-icons/fa";
import { Link } from 'react-router-dom';
import { FaHome } from "react-icons/fa";
import { FaDownload, FaArrowLeft, FaChartPie } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import PdfRenderer from './PdfRenderer';
import Tesseract from "tesseract.js";
import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.entry';
import Dashboard from '../../BSA_dashboard/Dashboard';

const ResultPage = () => {
    const location = useLocation();
    const [data, setData] = useState([]);
    const [selectedHeader, setSelectedHeader] = useState('Date');
    const [searchQuery, setSearchQuery] = useState('');
    const [editingCell, setEditingCell] = useState({ row: null, column: null }); 
    const [dropdownActive, setDropdownActive] = useState(false);
    const [pdfWidth, setPdfWidth] = useState(50);
    const [pdfData, setPdfData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [extractionDone, setExtractionDone] = useState(false);
    const [analysisTriggered, setAnalysisTriggered] = useState(false);
    const [pdfText, setPdfText] = useState('');
    const [totalCredited, setTotalCredited] = useState(0);
    const [totalDebited, setTotalDebited] = useState(0);
    const [matchPercentage, setMatchPercentage] = useState(0);
    const [matchedEntries, setMatchedEntries] = useState([]);
    const [unmatchedEntries, setUnmatchedEntries] = useState([]);
    const [analyzerOpen, setAnalyzerOpen] = useState(false);
    const [showDashboard, setShowDashboard] = useState(false);
    
    // New state variables for multiple PDF handling
    const [selectedPdfIndex, setSelectedPdfIndex] = useState(0);
    const [multiPdfData, setMultiPdfData] = useState(null);
    const [pdfDropdownActive, setPdfDropdownActive] = useState(false);
    const [currentPdfName, setCurrentPdfName] = useState('');

    useEffect(() => {
        // Check if we have multiple PDF data or single PDF data
        if (location.state?.multiPdfData) {
            console.log("Multiple PDF Data received:", location.state.multiPdfData);
            setMultiPdfData(location.state.multiPdfData);
            
            // Set up the first successful PDF as default
            const successfulFiles = location.state.multiPdfData.files.filter(file => file.status === 'success');
            if (successfulFiles.length > 0) {
                setSelectedPdfIndex(0);
                setCurrentPdfName(successfulFiles[0].filename);
                loadPdfData(successfulFiles[0], 0);
            }
        } else if (location.state?.apiData && location.state?.fileData && !pdfData) {
            // Handle single PDF upload (existing logic)
            console.log("Single PDF Data received, starting extraction...");
            
            try {
                const transactions = location.state.apiData.data.transactions || [];
                setData(transactions);
            } catch (error) {
                console.error("Error processing API data:", error);
                setData([]);
            }
            
            const pdfFile = location.state.fileData.find(file => file.base64);
            if (pdfFile?.base64) {
                const base64Data = pdfFile.base64.includes('data:application/pdf;base64,') 
                    ? pdfFile.base64.split('data:application/pdf;base64,')[1] 
                    : pdfFile.base64;
                
                if (!pdfData) {
                    console.log("Starting background PDF extraction...");
                    setPdfData(base64Data);
                    setLoading(true);
                    extractTextFromPDF(base64Data);
                }
            }
        }
    }, []);

    const loadPdfData = (fileData, index) => {
        if (fileData.status === 'success') {
            const transactions = fileData.data.transactions || [];
            setData(transactions);
            setCurrentPdfName(fileData.filename);
            
            // Find corresponding PDF base64 data from fileData
            const matchingPdfFile = location.state.fileData?.find(file => 
                file.name === fileData.filename && file.base64
            );
            
            if (matchingPdfFile?.base64) {
                const base64Data = matchingPdfFile.base64.includes('data:application/pdf;base64,') 
                    ? matchingPdfFile.base64.split('data:application/pdf;base64,')[1] 
                    : matchingPdfFile.base64;
                
                setPdfData(base64Data);
                setLoading(true);
                setExtractionDone(false);
                setPdfText('');
                extractTextFromPDF(base64Data);
            }
        }
    };

    const handlePdfSelection = (fileIndex) => {
        const successfulFiles = multiPdfData.files.filter(file => file.status === 'success');
        if (fileIndex >= 0 && fileIndex < successfulFiles.length) {
            setSelectedPdfIndex(fileIndex);
            loadPdfData(successfulFiles[fileIndex], fileIndex);
            setPdfDropdownActive(false);
        }
    };

    const extractTextFromPDF = async (base64) => {
        console.log("Starting fast and safe PDF text extraction...");
        try {
            const pdfData = atob(base64);
            const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
            console.log(`PDF loaded with ${pdf.numPages} pages.`);

            let combinedText = '';
            const BATCH_SIZE = 5;
            const DELAY_BETWEEN_BATCHES = 200;

            const processPage = async (pageNum) => {
                const page = await pdf.getPage(pageNum);
                const scale = 2;
                const viewport = page.getViewport({ scale });

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");
                canvas.width = viewport.width;
                canvas.height = viewport.height;

                await page.render({ canvasContext: context, viewport }).promise;
                const imageUrl = canvas.toDataURL("image/png");

                console.log(`Running OCR on page ${pageNum}...`);
                const { data: { text } } = await Tesseract.recognize(imageUrl, "eng");
                console.log(`Text extracted from page ${pageNum}:`, text.substring(0, 100) + "...");
                return text;
            };

            const processBatch = async (start, end) => {
                const promises = [];
                for (let i = start; i <= end; i++) {
                    promises.push(processPage(i));
                }
                const results = await Promise.all(promises);
                combinedText += results.join(" ");
            };

            const processAllPages = async () => {
                for (let i = 1; i <= pdf.numPages; i += BATCH_SIZE) {
                    const end = Math.min(i + BATCH_SIZE - 1, pdf.numPages);
                    await processBatch(i, end);
                    console.log(`Processed pages ${i} to ${end}`);
                    await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
                }
                console.log("Completed PDF text extraction.");
                setPdfText(combinedText.toLowerCase().trim());
                setExtractionDone(true);
            };

            processAllPages();
        } catch (error) {
            console.error("Error during fast and safe PDF text extraction:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (extractionDone && pdfText && analysisTriggered) {
            console.log("Triggering analysis after extraction...");
            analyzeContent();
        }
    }, [extractionDone, pdfText, analysisTriggered]);

    const normalizeText = (text) => {
        return text
            .toLowerCase()
            .replace(/,/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    };

    const normalizeAmount = (amount) => {
        return parseFloat(amount.toString().replace(/,/g, '')).toFixed(2);
    };

    const analyzeContent = () => {
        console.log("Starting content analysis...");
        
        // Get current PDF data
        let currentApiData = null;
        if (multiPdfData) {
            const successfulFiles = multiPdfData.files.filter(file => file.status === 'success');
            if (successfulFiles[selectedPdfIndex]) {
                currentApiData = successfulFiles[selectedPdfIndex].data;
            }
        } else {
            currentApiData = location.state?.apiData?.data;
        }

        if (currentApiData) {
            setTotalCredited(currentApiData.total_credit.toFixed(2));
            setTotalDebited(currentApiData.total_debit.toFixed(2));
        } else {
            let credited = 0;
            let debited = 0;
            
            data.forEach(item => {
                const amount = normalizeAmount(item.Amount);
                if (item["Nature of Amount"].toLowerCase() === "credit") {
                    credited += parseFloat(amount);
                } else if (item["Nature of Amount"].toLowerCase() === "debit") {
                    debited += parseFloat(amount);
                }
            });
            
            setTotalCredited(credited.toFixed(2));
            setTotalDebited(debited.toFixed(2));
        }

        if (extractionDone && pdfText) {
            let matchCount = 0;
            let matched = [];
            let unmatched = [];

            const cleanedPdfText = normalizeText(pdfText);
            console.log("Cleaned PDF Text (first 200 chars):", cleanedPdfText.substring(0, 200) + "...");

            data.forEach(item => {
                const amount = normalizeAmount(item.Amount);
                const rowString = normalizeText(`${item.Date} ${item.Description} ${amount} ${item["Nature of Amount"]}`);

                if (
                    cleanedPdfText.includes(rowString) ||
                    cleanedPdfText.includes(normalizeText(item.Description)) ||
                    cleanedPdfText.includes(amount)
                ) {
                    matchCount++;
                    matched.push(item);
                } else {
                    unmatched.push(item);
                }
            });

            const matchPercentage = data.length > 0 ? ((matchCount / data.length) * 100).toFixed(2) : "0.00";
            console.log("Match Percentage:", matchPercentage);

            setMatchPercentage(matchPercentage);
            setMatchedEntries(matched);
            setUnmatchedEntries(unmatched);
        }

        console.log("Content analysis completed.");
    };

    const filteredData = data.filter((row) => {
        const value = row[selectedHeader] || '';
        return value.toString().toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleResize = (event) => {
        const newWidth = (event.clientX / window.innerWidth) * 100;
        if (newWidth > 10 && newWidth < 90) {
            setPdfWidth(newWidth);
        }
    };

    const handleResizeStart = (e) => {
        e.preventDefault();
        document.addEventListener('mousemove', handleResize);
        document.addEventListener('mouseup', handleResizeEnd);
    };

    const handleResizeEnd = () => {
        document.removeEventListener('mousemove', handleResize);
        document.removeEventListener('mouseup', handleResizeEnd);
    };

    const handleSaveAll = () => {
        const wb = XLSX.utils.book_new();
        const wsData = data.map((item) => ({
            'Sr No': item.SrNo,
            Date: item.Date,
            Description: item.Description,
            Amount: item.Amount,
            'Nature of Amount': item['Nature of Amount'],
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, `Data_${currentPdfName}`);
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });
        const blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `edited_bank_data_${currentPdfName}.xlsx`;
        link.click();
    };

    const s2ab = (s) => {
        const buf = new ArrayBuffer(s.length);
        const view = new Uint8Array(buf);
        for (let i = 0; i < s.length; i++) {
            view[i] = s.charCodeAt(i) & 0xff;
        }
        return buf;
    };

    const handleDoubleClick = (rowIndex, key) => {
        setEditingCell({ rowIndex, key });
    };

    const handleBlur = (e, rowIndex, key) => {
        const updatedData = [...data];
        updatedData[rowIndex] = { ...updatedData[rowIndex], [key]: e.target.innerText };
        setData(updatedData);
        setEditingCell({ rowIndex: null, key: null });
    };

    // Get current financial data for dashboard
const getCurrentFinancialData = () => {
    if (multiPdfData) {
        const successfulFiles = multiPdfData.files.filter(file => file.status === 'success');
        
        // Calculate combined totals
        const combinedCredit = successfulFiles.reduce((total, file) => {
            return total + (file.data?.total_credit || 0);
        }, 0);
        
        const combinedDebit = successfulFiles.reduce((total, file) => {
            return total + (file.data?.total_debit || 0);
        }, 0);
        
        if (successfulFiles[selectedPdfIndex]) {
            const currentData = successfulFiles[selectedPdfIndex].data;
            return {
                totalCredit: currentData.total_credit || 0,
                totalDebit: currentData.total_debit || 0,
                avgSalary: currentData.monthly_salary || 0,
                statement_period: currentData.statement_period || "N/A",
                transactions: currentData.category_percentage ? 
                    Object.entries(currentData.category_percentage).map(([name, value]) => ({
                        name,
                        value: parseFloat(value)
                    })) : [],
                userData: currentData.user_details || {},
                combinedCredit: combinedCredit,
                combinedDebit: combinedDebit, // Add combined debit
                fileCount: successfulFiles.length
            };
        }
    } else if (location.state?.apiData?.data) {
        return {
            totalCredit: location.state.apiData.data.total_credit || 0,
            totalDebit: location.state.apiData.data.total_debit || 0,
            avgSalary: location.state.apiData.data.monthly_salary || 0,
            statement_period: location.state.apiData.data.statement_period || "N/A",
            transactions: location.state.apiData.data.category_percentage ? 
                Object.entries(location.state.apiData.data.category_percentage).map(([name, value]) => ({
                    name,
                    value: parseFloat(value)
                })) : [],
            userData: location.state.apiData.data.user_details || {},
            fileCount: 1 // Single file - no combined widget will show
        };
    }
    return null;
};
    return (
        <>
        {showDashboard ? (
            // Dashboard view with back button
            <div className="dashboard-wrapper">
              <button 
                onClick={() => setShowDashboard(false)}
                className="back-to-analysis-btn"
              >
                <span className="close-icon">×</span>
              </button>

              <Dashboard 
                financialData={getCurrentFinancialData()} 
              />
            </div>
        ) : (

        <div className="third-page">
            <nav className="navbar1" style={{ padding: "15px 15px" }}>
                <div className="navbar1-left">
                    <div className="icon-group">
                        <button
                            onClick={() => {
                                window.location.href = '/bsa';
                            }}
                            className="icon-button"
                            style={{ color: "#214a69" }}
                        >
                            <FaArrowLeft size={20} />
                        </button>
                    </div>
                    <h1 style={{ fontWeight: "bold" }}>
                        Bank Statement Analysis
                        {multiPdfData && (
                            <span style={{ fontSize: '14px', color: '#666', marginLeft: '10px' }}>
                                ({multiPdfData.summary.total_files} files uploaded)
                            </span>
                        )}
                    </h1>
                </div>
                <div className="navbar1-right">
                    <div className="controls-container1">
                        <div className="customize-and-icons">
                            {/* PDF Selection Dropdown for Multiple PDFs */}
                            {multiPdfData && (
                                <div className="pdf-selector-container">
                                    <div
                                        className={`dropdown pdf-dropdown ${pdfDropdownActive ? 'active' : ''}`}
                                        onClick={() => setPdfDropdownActive(!pdfDropdownActive)}
                                    >
                                        <FaFileAlt className="customize-buttons" />
                                        <span className="current-pdf-name">{currentPdfName}</span>
                                        <div className="dropdown-content">
                                            {multiPdfData.files
                                                .filter(file => file.status === 'success')
                                                .map((file, index) => (
                                                <span
                                                    key={index}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handlePdfSelection(index);
                                                    }}
                                                    style={{
                                                        backgroundColor: selectedPdfIndex === index ? '#e0e0e0' : 'white',
                                                        padding: '8px 12px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {file.filename}
                                                    {file.status === 'success' ? 
                                                        <span style={{ color: 'green', marginLeft: '5px' }}>✓</span> :
                                                        <span style={{ color: 'red', marginLeft: '5px' }}>✗</span>
                                                    }
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            <button
                                onClick={() => {
                                    console.log("Analyzer button clicked.");
                                    setShowDashboard(true);
                                    setAnalysisTriggered(true);
                                    analyzeContent();
                                }}
                                className="analyze-button"
                            >
                                <FaChartPie size={25} />
                            </button>
                            <button onClick={handleSaveAll} className="icon-button" style={{ color: "#214a69" }}>
                                <FaDownload size={20} />
                            </button>
    
                            {/* Filter Dropdown and Search Functionality */}
                            <div className="customize-container1">
                                <div
                                    className={`dropdown ${dropdownActive ? 'active' : ''}`}
                                    onClick={() => setDropdownActive(!dropdownActive)}
                                >
                                    <FaFilter className="customize-buttons" />
                                    <div className="dropdown-content">
                                        {['Date', 'Description', 'Amount', 'Nature of Amount'].map((header, index) => (
                                            <span
                                                key={index}
                                                onClick={() => {
                                                    setSelectedHeader(header);
                                                    setDropdownActive(false);
                                                }}
                                                style={{
                                                    backgroundColor: selectedHeader === header ? '#e0e0e0' : 'white',
                                                }}
                                            >
                                                {header.replace(/_/g, ' ')}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder={`Search in ${selectedHeader.replace('_', ' ')}`}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Link to="/dashboard">
                                    <FaHome size={22} color="#214a69" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
            
            <main className="third-page-content">
                <div className="split-container">
                    {/* PDF Section */}
                    <div className="pdf-viewer" style={{ width: `${pdfWidth}%` }}> 
                        {pdfData ? (
                            <PdfRenderer pdfData={pdfData} />
                        ) : (
                            <p>No PDF Selected</p>
                        )}
                    </div>
    
                    {/* Resizer */}
                    <div
                        className="resizer"
                        onMouseDown={handleResizeStart}
                    />
    
                    {/* Table Section */}
                    <div className="table-container" style={{ width: `${100 - pdfWidth}%` }}>
                        <table className="data-table1">
                            <thead>
                                <tr>
                                    <th>Sr.No</th>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Amount</th>
                                    <th>Nature of Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.length > 0 ? (
                                    filteredData.map((item, rowIndex) => (
                                        <tr key={rowIndex}>
                                            <td
                                                onDoubleClick={() => handleDoubleClick(rowIndex, 'SrNo')}
                                                contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === 'SrNo'}
                                                onBlur={(e) => handleBlur(e, rowIndex, 'SrNo')}
                                                suppressContentEditableWarning
                                            >
                                                {rowIndex + 1}
                                            </td>
                                            <td
                                                onDoubleClick={() => handleDoubleClick(rowIndex, 'Date')}
                                                contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === 'Date'}
                                                onBlur={(e) => handleBlur(e, rowIndex, 'Date')}
                                                suppressContentEditableWarning
                                            >
                                                {item.Date || 'N/A'}
                                            </td>
                                            <td
                                                onDoubleClick={() => handleDoubleClick(rowIndex, 'Description')}
                                                contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === 'Description'}
                                                onBlur={(e) => handleBlur(e, rowIndex, 'Description')}
                                                suppressContentEditableWarning
                                            >
                                                {item.Description || 'N/A'}
                                            </td>
                                            <td
                                                onDoubleClick={() => handleDoubleClick(rowIndex, 'Amount')}
                                                contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === 'Amount'}
                                                onBlur={(e) => handleBlur(e, rowIndex, 'Amount')}
                                                suppressContentEditableWarning
                                            >
                                                {item.Amount || 'N/A'}
                                            </td>
                                            <td
                                                onDoubleClick={() => handleDoubleClick(rowIndex, 'Nature of Amount')}
                                                contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === 'Nature of Amount'}
                                                onBlur={(e) => handleBlur(e, rowIndex, 'Nature of Amount')}
                                                suppressContentEditableWarning
                                            >
                                                {item['Nature of Amount'] || 'N/A'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5">No matching data found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
        )}
        </>
    );   
};

export default ResultPage;