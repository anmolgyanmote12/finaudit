
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Sign_check.css';
import { Link, useNavigate } from 'react-router-dom';
import { FaHome } from "react-icons/fa";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { Tooltip } from "react-tooltip";
import { FaDownload, FaArrowLeft } from 'react-icons/fa';
import { FaFilter } from "react-icons/fa";
import 'react-medium-image-zoom/dist/styles.css';
import * as XLSX from 'xlsx';
import ZoomModal_Sign from '../ZoomModal_Sign/ZoomModal_Sign'; // Import your custom ZoomableModal component

const ThirdPage = () => {
    const location = useLocation();
    const [data, setData] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalImage, setModalImage] = useState(null);
    const [dropdownActive, setDropdownActive] = useState(false);
    const [selectedHeader, setSelectedHeader] = useState('Image_Name'); // Default to 'date' for the initial header
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (location.state && location.state.apiData) {
            try {
                const flattenedData = location.state.apiData.data.flat();
                setData(flattenedData);
            } catch (error) {
                console.error('Error processing data:', error);
                setData([]);
            }
        }
    }, [location.state]);

    const filteredData = data.filter((row) => {
        const value = row[selectedHeader] || '';
        return value.toString().toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleIconClick = (item) => {
        if (!item || !item['Cheque Image'] || !item['Original Image']) {
            alert('One or both images are not available for this item.');
            return;
        }
        setSelectedItem(item);
        setModalImage({
            chequeImage: getImageSrc(item['Cheque Image']),
            originalImage: getImageSrc(item['Original Image'])
        });
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedItem(null);
        setModalImage(null);
    };

    // Function to determine progress bar class based on percentage match
    const getProgressBarClass = (percentageMatch) => {
        if (percentageMatch >= 75) {
            return 'green'; // High match
        } else if (percentageMatch >= 50) {
            return 'yellow'; // Medium match
        } else {
            return 'red'; // Low match
        }
    };

    const getImageSrc = (base64String) => {
        try {
            if (!base64String) {
                throw new Error('No image data available');
            }
            return `data:image/png;base64,${base64String}`;
        } catch (error) {
            console.error('Error converting Base64 to image URL:', error);
            return '/path-to-placeholder-image.png';
        }
    };

    const handleSaveAll = () => {
        const wb = XLSX.utils.book_new();
        const wsData = data.map(item => ({
            'Image Name': item['Image_Name'],
            'Account Number': item['Account_Number'],
            'Percentage Match': `${item.Percentage_Match}%`
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, 'All_Data');

        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });
        const blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'all_data.xlsx';
        link.click();
    };

    const s2ab = (s) => {
        const buf = new ArrayBuffer(s.length);
        const view = new Uint8Array(buf);
        for (let i = 0; i < s.length; i++) {
            view[i] = s.charCodeAt(i) & 0xFF;
        }
        return buf;
    };

    useEffect(() => {
        // Disable back and forward navigation
        window.history.pushState(null, '', window.location.href);
        
        const popStateHandler = () => {
          window.history.pushState(null, '', window.location.href);
        };
    
        // Add popstate event listener
        window.addEventListener('popstate', popStateHandler);
    
        // Cleanup listener when the component unmounts
        return () => {
          window.removeEventListener('popstate', popStateHandler);
        };
      }, []);

    return (
        <div className="third-page">
        <nav className="navbar1" style={{ padding: "15px 15px" }}>
            <div className="navbar1-left">
            <div className="icon-group">
            <button
                        onClick={() => {
                            window.location.href = '/signature';  // This will refresh the page
                        }}
                        className="icon-button"
                        style={{ color: "#214a69" }}
                    >
                        <FaArrowLeft size={20} />
                    </button>
                        </div>
                <h1 style={{ fontWeight: "bold"}}>Signature Verification</h1>
            </div>
            <div className="navbar1-right">
            <div className="controls-container1">
                    <div className="customize-and-icons">
                        <button onClick={handleSaveAll} className="icon-button" style={{color:"#214a69"}}>
                            <FaDownload size={20} />
                        </button>

                        {/* Customize Dropdown and Search Functionality */}
                        <div className="customize-container1">
                            <div
                                className={`dropdown ${dropdownActive ? 'active' : ''}`}
                                onClick={() => setDropdownActive(!dropdownActive)}
                            >
                                <FaFilter className="customize-buttons"/>
                                <div className="dropdown-content">
                                    {['Image_Name', 'Account_Number', 'Percentage_Match'].map((header, index) => (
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
                                            {header.replace(/_/g, ' ')} {/* Converts to a nice readable format */}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <input
                                type="text"
                                className="search-input"
                                placeholder={`Search in ${selectedHeader.replace('_', ' ')}`} // Display selected field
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
                <th className="sl-number-header">Sr. No</th>
                <th>Image Name</th>
                <th>Account Number</th>
                <th>Percentage Match</th>
                <th>Manual Verification</th>
            </tr>
        </thead>
        <tbody>
        {filteredData.length > 0 ? (
    filteredData.map((item, index) => (
        <tr key={index}>
            <td className="sl-number">{index + 1}</td>
            <td className="wrap-text">{item['Image_Name']}</td> {/* Apply text wrap here */}
            <td>{item['Account_Number']}</td>
            <td>
                <div className="progression-bar">
                    <div
                        className={`progress-bar-fill ${getProgressBarClass(item.Percentage_Match)}`}
                        style={{ width: `${item.Percentage_Match}%` }}
                    >
                        {item.Percentage_Match}%
                    </div>
                </div>
            </td>
            <td>
                <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="icon-button"
                    onClick={() => handleIconClick(item)}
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
        <td colSpan="5" style={{ textAlign: 'center' }}>No Data Available</td>
    </tr>
)}

        </tbody>
    </table>

    {loading && (
        <div className="loading-icon">
            <div className="spinner-border" role="status">
                <span className="sr-only">Loading...</span>
            </div>
        </div>
    )}
</main>


            {/* Zoomable modal */}
            {modalImage && (
                <ZoomModal_Sign
                    imageUrl={modalImage}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    );
};

export default ThirdPage;
