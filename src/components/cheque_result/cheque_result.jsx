import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FaHome } from 'react-icons/fa';
import { FaDownload, FaArrowLeft } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { Tooltip } from "react-tooltip";
import * as XLSX from 'xlsx';
import './cheque_result.css';
import { FaFilter } from "react-icons/fa";
import '@fortawesome/fontawesome-free/css/all.min.css';
import ZoomableModal from '../ZoomableModal/ZoomableModal';

function Table() {
    const [data, setData] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalImage, setModalImage] = useState(null);
    const [selectedHeader, setSelectedHeader] = useState('date');
    const [editingCell, setEditingCell] = useState({ row: null, column: null }); 
    const [searchQuery, setSearchQuery] = useState('');
    const [dropdownActive, setDropdownActive] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedData = localStorage.getItem('apiData');
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            const formattedData = parsedData.map((item, index) => ({
                id: index + 1,
                date: item.generated_date || '',
                accountNumber: item.bank_account_number.join(', '),
                amountInWords: item.generated_text,
                amountInFigures: item.generated_text2,
                extractedMICR: item.last_line,
                chequeNumber: item.cheque_number,
                transactionCode: item.last_two_chars,
                image_file: item.image_file,
                folder_name: item.folder_name || 'default_folder',
            }));
            setData(formattedData);
        }
    }, []);

    const handlePreview = async (index) => {
        const row = data[index];
        const imageFileName = row.image_file;
        console.log("File",imageFileName)
        const folderName = row.folder_name;
        console.log("foldername",folderName)

        try {
            const response = await fetch(`http://192.168.12.117:8011/extracted_images/${folderName}/${imageFileName}`, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch image');
            }

            const blob = await response.blob();
            const imageUrl = URL.createObjectURL(blob);

            setModalImage(imageUrl);
            setModalOpen(true);
        } catch (error) {
            console.error('Error fetching image:', error);
            alert('Failed to preview the image.');
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setModalImage(null);
    };

    const filteredData = data.filter((row) => {
        const value = row[selectedHeader] || '';
        return value.toString().toLowerCase().includes(searchQuery.toLowerCase());
    });

    // const handleDownloadExcel = () => {
    //     const worksheet = XLSX.utils.json_to_sheet(data.map(row => ({
    //         id: row.id,
    //         date: row.date || '',
    //         accountNumber: row.accountNumber,
    //         amountInWords: row.amountInWords,
    //         amountInFigures: row.amountInFigures,
    //         extractedMICR: row.extractedMICR,
    //         chequeNumber: row.chequeNumber,
    //         transactionCode: row.transactionCode,
    //     })));

    //     const workbook = XLSX.utils.book_new();
    //     XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    //     XLSX.writeFile(workbook, 'table_data.xlsx');
    // };

    const handleDownloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(data.map(row => ({
            id: row.id,
            date: row.date || '',
            accountNumber: row.accountNumber,
            amountInWords: row.amountInWords,
            amountInFigures: row.amountInFigures,
            extractedMICR: row.extractedMICR,
            chequeNumber: row.chequeNumber,
            transactionCode: row.transactionCode,
        })));
    
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
        const blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'edited_table_data.xlsx';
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
    
    return (
        <div className="third-page">
            <nav className="navbar1" style={{ padding: "15px 15px" }}>
                <div className="navbar1-left">
                    <div className="icon-group">
                    <button
                        onClick={() => {
                            window.location.href = '/cheque';  // This will refresh the page
                        }}
                        className="icon-button"
                        style={{ color: "#214a69" }}
                    >
                        <FaArrowLeft size={20} />
                    </button>
                    </div>
                    <h1 style={{ fontWeight: "bold" }}>Cheque Analysis</h1>
                </div>
                <div className="navbar1-right">
                    <div className="controls-container1">
                        <div className="customize-and-icons">
                            <button
                                onClick={handleDownloadExcel}
                                className="icon-button"
                                style={{ color: "#214a69" }}
                            >
                                <FaDownload size={20} />
                            </button>
                            <div className="customize-container1">
                                <div
                                    className={`dropdown ${dropdownActive ? 'active' : ''}`}
                                    onClick={() => setDropdownActive(!dropdownActive)}
                                >
                                    <FaFilter className="customize-buttons" />
                                    <div className="dropdown-content">
                                        {["date", "accountNumber", "amountInWords", "amountInFigures", "extractedMICR", "chequeNumber", "transactionCode"].map((header, index) => (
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
                <table className="data-table">
                    <thead>
                        <tr>
                            {['Date', 'Bank Account Number', 'Amount in Words', 'Amount in Figures', 'Extracted MICR', 'Cheque Number', 'Transaction Code', 'Preview'].map((header, index) => (
                                <th key={index} style={{ textAlign: 'center' }}>{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.length > 0 ? (
                            filteredData.map((row, rowIndex) => (
                                <tr key={row.id}>
                                    {['date', 'accountNumber', 'amountInWords', 'amountInFigures', 'extractedMICR', 'chequeNumber', 'transactionCode'].map((key, colIndex) => (
                                        <td
                                            key={colIndex}
                                            style={{ textAlign: 'center' }}
                                            onDoubleClick={() => handleDoubleClick(rowIndex, key)}
                                            contentEditable={editingCell.rowIndex === rowIndex && editingCell.key === key}
                                            onBlur={(e) => handleBlur(e, rowIndex, key)}
                                            suppressContentEditableWarning
                                            className={key === 'Description' ? 'wrap-text' : ''}
                                        >
                                            {row[key] || 'N/A'}
                                        </td>
                                    ))}
                                    <td style={{ textAlign: 'center' }}>
                                        <FontAwesomeIcon
                                            icon={faCheckCircle}
                                            className="icon-button"
                                            onClick={() => handlePreview(rowIndex)}
                                            style={{ cursor: 'pointer' }}
                                            data-tooltip-id="confirm-tooltip"
                                            data-tooltip-content="Click to preview"
                                        />
                                        <Tooltip id="confirm-tooltip" place="bottom" />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" style={{ textAlign: 'center' }}>No Data Available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </main>
    
            {modalOpen && (
                <ZoomableModal imageUrl={modalImage} onClose={closeModal} />
            )}
        </div>
    );
}
    
export default Table;
    
