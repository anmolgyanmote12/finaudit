import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaDownload, FaArrowLeft } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { FaHome } from "react-icons/fa";
import * as XLSX from 'xlsx';
import Preview from './Preview'; 
import './Kyc_Result.css';

function Table() {
    const [data, setData] = useState([]);
    const [selectedHeader, setSelectedHeader] = useState('date');
    const [searchQuery, setSearchQuery] = useState('');
    const [files, setFiles] = useState([]);
    const [currentFileIndex, setCurrentFileIndex] = useState(0);
    const [leftWidth, setLeftWidth] = useState(50); // Initial width of the previewer container
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const storedData = localStorage.getItem('Data');
    
        if (storedData) {
            try {
                const parsedResponse = JSON.parse(storedData);
                if (Array.isArray(parsedResponse.data)) {
                    const formattedData = parsedResponse.data.map((item, index) => ({
                        id: index + 1,
                        aadharNameMatch: item['% Match of Aadhar Name with Bank Form'] || '',
                        addressMatch: item['% Match of Address as per Bank Form with aadhar'] || '',
                        panNameMatch: item['% Match of PAN Name with Bank Form'] || '',
                        panNumberMatch: item['% Match of PAN number with Bank Form'] || '',
                        pincodeMatch: item['% Match of Pincode on Aadhar as per bank form'] || '',
                        aadharPanNameMatch: item['% match of Aadhar name with PAN'] || '',
                        aadharBackPage: item['Aadhar Card Back page received (Yes/No)'] || '',
                        aadharFrontPage: item['Aadhar Card front page received (Yes/No)'] || '',
                        aadharMaskBack: item['Aadhar Mask - Back page(Yes/No)'] || '',
                        aadharMaskFront: item['Aadhar Mask - Front page(Yes/No)'] || '',
                        digitalForm60: item['Digital Form 60 received (Yes/No)'] || '',
                        errorCodes: item['Error Codes'] || '',
                        glNo: item['GL No.'] || '',
                        loanFormReceived: item['Loan application form received (Yes/No)'] || '',
                        panCardReceived: item['PAN card received (Yes/No)'] || ''
                    }));
                    setData(formattedData);
                } else {
                    console.error("Unexpected data format: `data` is not an array", parsedResponse.data);
                }
            } catch (error) {
                console.error("Failed to parse stored data:", error);
            }
        }

        const fileData = location.state?.fileData || [];
        setFiles(fileData);
    }, [location.state]);

    const handleFileSelect = (index) => {
        setCurrentFileIndex(index);
    };

    const filteredData = data.filter((row) => {
        const value = row[selectedHeader] || '';
        return value.toString().toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleDownloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(data.map(row => ({
            '% Match of Aadhar Name with Bank Form': row.aadharNameMatch || '',
            '% Match of Address as per Bank Form with Aadhar': row.addressMatch || '',
            '% Match of PAN Name with Bank Form': row.panNameMatch || '',
            '% Match of PAN Number with Bank Form': row.panNumberMatch || '',
            '% Match of Pincode on Aadhar as per Bank Form': row.pincodeMatch || '',
            '% Match of Aadhar Name with PAN': row.aadharPanNameMatch || '',
            'Aadhar Card Back Page Received (Yes/No)': row.aadharBackPage || '',
            'Aadhar Card Front Page Received (Yes/No)': row.aadharFrontPage || '',
            'Aadhar Mask - Back Page (Yes/No)': row.aadharMaskBack || '',
            'Aadhar Mask - Front Page (Yes/No)': row.aadharMaskFront || '',
            'Digital Form 60 Received (Yes/No)': row.digitalForm60 || '',
            'Error Codes': row.errorCodes || '',
            'GL No.': row.glNo || '',
            'Loan Application Form Received (Yes/No)': row.loanFormReceived || '',
            'PAN Card Received (Yes/No)': row.panCardReceived || ''
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        XLSX.writeFile(workbook, 'table_data.xlsx');
    };

    // Resizer logic
    const handleResize = (event) => {
        const newWidth = (event.clientX / window.innerWidth) * 100;
        if (newWidth > 10 && newWidth < 90) {
            setLeftWidth(newWidth);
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

    return (
        <div className="third-page">
            <nav className="navbar1" style={{ padding: "15px 15px" }}>
                <div className="navbar1-left">
                    <div className="icon-group">
                    <button
                        onClick={() => {
                            window.location.href = '/kyc';  // This will refresh the page
                        }}
                        className="icon-button"
                        style={{ color: "#214a69" }}
                    >
                        <FaArrowLeft size={20} />
                    </button>
                    </div>
                    <h1 style={{ fontWeight: "bold"}}>KYC</h1>
                </div>
                <div className="navbar1-right">
                    <div className="controls-container1">
                        <div className="customize-and-icons">
                            <button onClick={handleDownloadExcel} className="icon-button" style={{color:"#214a69"}}>
                                <FaDownload size={20} />
                            </button>
                            <div className="customize-container1">
                                {/* <div
                                    className={`dropdown ${dropdownActive ? 'active' : ''}`}
                                    onClick={() => setDropdownActive(!dropdownActive)}
                                >
                                    <FaFilter className="customize-buttons"/>
                                    <div className="dropdown-content">
                                        {['aadharNameMatch', 'accountNumber', 'amountInWords', 'amountInFigures', 'extractedMICR', 'chequeNumber', 'transactionCode'].map((header, index) => (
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
                                /> */}
                                <Link to="/dashboard">
                                    <FaHome size={22} color="#214a69" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="third-page-content" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="second-part" style={{ display: 'flex' }}>
                    <div
                        className="previewer"
                        style={{ width: `${leftWidth}%` }}
                    >
                        <Preview
                            files={files}
                            currentFileIndex={currentFileIndex}
                            onFileSelect={handleFileSelect}
                        />
                    </div>
                    
                    <div
                        className="resizer"
                        onMouseDown={handleResizeStart}
                    />
                    
                    <div
                        className="table-container"
                        style={{ width: `${100 - leftWidth}%`, padding: '0 10px' }}
                    >
                        <div className="table-data">
                            {filteredData.length > 0 ? (
                                filteredData.map((row, index) => (
                                    <div key={index} className="table-row">
                                        <div><strong>% Match of Aadhar Name with Bank Form:</strong> <span>{row.aadharNameMatch}</span></div>
                                        <div><strong>% Match of Address as per Bank Form with Aadhar:</strong> <span>{row.addressMatch}</span></div>
                                        <div><strong>% Match of PAN Name with Bank Form:</strong> <span>{row.panNameMatch}</span></div>
                                        <div><strong>% Match of PAN Number with Bank Form:</strong> <span>{row.panNumberMatch}</span></div>
                                        <div><strong>% Match of Pincode on Aadhar as per Bank Form:</strong> <span>{row.pincodeMatch}</span></div>
                                        <div><strong>% Match of Aadhar Name with PAN:</strong> <span>{row.aadharPanNameMatch}</span></div>
                                        <div><strong>Aadhar Card Back Page Received:</strong> <span>{row.aadharBackPage}</span></div>
                                        <div><strong>Aadhar Card Front Page Received:</strong> <span>{row.aadharFrontPage}</span></div>
                                        <div><strong>Aadhar Mask - Back Page:</strong> <span>{row.aadharMaskBack}</span></div>
                                        <div><strong>Aadhar Mask - Front Page:</strong> <span>{row.aadharMaskFront}</span></div>
                                        <div><strong>Digital Form 60 Received:</strong> <span>{row.digitalForm60}</span></div>
                                        <div><strong>Error Codes:</strong> <span>{row.errorCodes}</span></div>
                                        <div><strong>GL No.:</strong> <span>{row.glNo}</span></div>
                                        <div><strong>Loan Application Form Received:</strong> <span>{row.loanFormReceived}</span></div>
                                        <div><strong>PAN Card Received:</strong> <span>{row.panCardReceived}</span></div>
                                    </div>
                                ))
                            ) : (
                                <div>No Data Available</div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Table;

