import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import JSZip from 'jszip';
import '../Sign_dashbrd/Sign_dashbrd.css';
import { useDropzone } from "react-dropzone";
import uploadImg from '../../assets/upload.png';
import imageIcon from '../../assets/ai-technology.png';
import pdfIcon from '../../assets/pdf.png';
import tick from '../../assets/check-list.png';
import home from '../../assets/clipboard-1738908617689.png';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import warningIcon from '../../assets/warning.png';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function UploadPage() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [recentUploads, setRecentUploads] = useState([]);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [visualizationIndex, setVisualizationIndex] = useState(0);
  const [dropzoneBlurred, setDropzoneBlurred] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false); // Analyzing text state
  const [showMoreFiles, setShowMoreFiles] = useState(false); // Show +9 files if more than 6
  const [isVisualizationStarted, setIsVisualizationStarted] = useState(false);

  const navigate = useNavigate();
  const cancelVisualization = React.useRef(false);

  const handleFileChange = (event) => {
    if (!event.target.files.length) return; // Prevent processing if no files
  
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    setRecentUploads(files.map(file => ({ name: file.name, type: file.type, progress: 0, uploaded: false })));
    setShowMoreFiles(files.length > 6);
  
    handleUpload(files);
  
    // Reset file input value to allow re-selection of the same files after an error
    event.target.value = "";
  };

  const zipAndUploadFolder = async (files) => {
    handleFileVisualization(files);
    const zip = new JSZip();
    const folderName = files[0]?.webkitRelativePath.split('/')[0]; // Extract folder name
    files.forEach(file => {
      zip.file(file.webkitRelativePath, file);
    });

    try {
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const formData = new FormData();
      formData.append('file', zipBlob, 'folder.zip');

      const response = await fetch('http://192.168.12.117:8011/extract_info', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Response from API:", data);

        // Store the response data in the state
        const formattedData = data.map(item => ({
          ...item,
          folder_name: folderName // Add the folder name to each item
        }));
        setResponseData(formattedData);
        setUploadComplete(true);
        setTimeout(() => {
          setIsAnalyzing(false); // Hide "Analyzing..."
          localStorage.setItem('apiData', JSON.stringify(formattedData));
          navigate('/table'); // Navigate after analyzing
        }, 3000);
        return true;
      } else {
        showErrorToast("An error occurred while uploading. Please refresh and try again");
        resetState();
        return false;
      }
    } catch (error) {
      console.error("Error uploading folder:", error);
      showErrorToast("An error occurred while uploading. Please refresh and try again");
      resetState();
      return false;
    }
  };

  const handleUpload = async (files) => {
    setIsUploading(true);
    const totalFiles = files.length;

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];
      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setRecentUploads(prevUploads => prevUploads.map(upload =>
          upload.name === file.name ? { ...upload, progress } : upload
        ));
      }
    }

    const uploadSuccess = await zipAndUploadFolder(files);
    setRecentUploads(prevUploads => prevUploads.map(upload =>
      ({ ...upload, uploading: !uploadSuccess })
    ));

    setUploadComplete(true);
    setIsUploading(false);
    setSelectedFiles([]);
  };

  const resetState = () => {
    cancelVisualization.current = true; // Stop visualization process
    setSelectedFiles([]); 
    setRecentUploads([]); 
    setVisualizationIndex(0);
    setDropzoneBlurred(false);  
    setIsAnalyzing(false);
    setIsVisualizationStarted(false);
    setShowMoreFiles(false);
    setResponseData(null);
  };
   

  const showErrorToast = (message) => {
    toast.error(message, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      icon: <img src={warningIcon} alt="error-icon" style={{ width: "20px" }} />,
    });
  };

  const handleFileVisualization = async (files) => {
    setIsVisualizationStarted(true);
    setVisualizationIndex(0);
    setDropzoneBlurred(false);
    cancelVisualization.current = false; // Reset cancel flag
  
    for (let i = 0; i < files.length; i++) {
      if (cancelVisualization.current) return; // Stop visualization if canceled
  
      setVisualizationIndex(i);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Delay for animation
  
      setRecentUploads(prevState => {
        const newState = [...prevState];
        if (newState[i]) {
          newState[i] = { ...newState[i], uploaded: true };
        }
        return newState;
      });
    }
  
    if (!cancelVisualization.current) {
      setDropzoneBlurred(true);
      setIsAnalyzing(true);
    }
  }; 

  const getFileIcon = (fileType) => {
    if (typeof fileType === "string" && fileType.includes("image")) {
      return imageIcon;
    } else if (fileType === "application/pdf") {
      return pdfIcon;
    }
    return uploadImg;
  };

  const renderFileBox = (file, index) => {
    return (
      <div
        key={index}
        className={`file-box ${index === visualizationIndex ? "in-visualization" : ""}`} // Add conditional class for animation
        style={{
          animationDelay: `${index * 0.5}s`, // Slight delay for staggered animation
        }}
      >
        <div className="file-box-overlay">
          {index === visualizationIndex && !file.uploaded && ( // Only show spinner for files that are being visualized
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgress size={40} thickness={4} />
            </Box>
          )}
        </div>
        <img
          src={getFileIcon(file.type)}
          alt="File Icon"
          className="file-icon"
        />
        <span className="file-name">{file.name}</span>
        {file.uploaded && (
          <span className="checkmark">
            <img src={tick} alt="Tick" />
          </span>
        )} {/* Show checkmark if file is uploaded */}
      </div>
    );
  };

  return (
    <div className="file-upload-wrapper">
      <div className="file-upload-container">
      <div className="corner-decor corner-top-left"></div>
        <div className="corner-decor corner-bottom-right"></div> 
        <div className="home">
          <Link to="/dashboard">
            <img src={home} width="28px" height="28px" alt="Home Icon" />
          </Link>
        </div>

        <div className={`dropzone-wrapper ${recentUploads.length > 0 ? 'shift-up' : ''}`}>
          <p className="upload-header">Effortless Cheque Information Extraction</p>
          <div
            {...useDropzone({
              accept: { "image/jpeg": [], "image/png": [], "image/gif": [], "application/pdf": [] },
              maxSize: 15 * 1024 * 1024,
              noClick: true,
              noKeyboard: true,
            })}
            className={`dropzone ${dropzoneBlurred ? 'blurred' : ''}`} // Apply blur effect when dropzoneBlurred is true
            onClick={() => document.getElementById("folder-input").click()}
          >
            <input
              type="file"
              id="folder-input"
              webkitdirectory="true"
              style={{ display: "none" }}
              onChange={handleFileChange}
              disabled={isVisualizationStarted} // Disable the input when visualization starts
            />
            <div className="dropzone-content">
              <img src={uploadImg} alt="Upload" className="upload-icon" />
              <p className="drag-text">Drag & Drop</p>
              <p className="browse-text">Or Select a folder to upload</p>
            </div>
          </div>
        </div>
  
        <div className="file-grid-wrapper">
          {recentUploads.length > 0 && (
            <div className="file-grid">
              {recentUploads.slice(0, 6).map(renderFileBox)} {/* Show only first 6 files */}
              {showMoreFiles && (
                <div className="file-box more-files">
                  <span>+{recentUploads.length - 6}</span>
                </div>
              )}
            </div>
          )}
          {isAnalyzing && <div className="analyzing-text">Analyzing</div>} {/* Fixed "Analyzing" text */}
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} closeOnClick pauseOnHover draggable />
    </div>
  );
}

export default UploadPage;
