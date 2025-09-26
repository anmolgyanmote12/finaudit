
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDropzone } from "react-dropzone";
import uploadImg from '../../assets/upload.png';
import imageIcon from '../../assets/ai-technology.png';
import pdfIcon from '../../assets/pdf.png';
import tick from '../../assets/check-list.png';
import home from '../../assets/clipboard-1738908617689.png';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import '../Sign_dashbrd/Sign_dashbrd.css';

function Kyc() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [recentUploads, setRecentUploads] = useState([]);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [visualizationIndex, setVisualizationIndex] = useState(0);
  const [dropzoneBlurred, setDropzoneBlurred] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showMoreFiles, setShowMoreFiles] = useState(false); // Show +9 files if more than 6
  const [isVisualizationStarted, setIsVisualizationStarted] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    processFiles(files);
  };

  const processFiles = (files) => {
    setSelectedFiles(files);

    const newUploads = files.map(file => ({
      name: file.name,
      progress: 0,
      uploading: true,
    }));
    setRecentUploads(newUploads);

    handleUpload(files);
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result); // this returns base64 encoded string
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const uploadFiles = async (files) => {
    handleFileVisualization(files);
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    try {
      const response = await fetch('http://192.168.5.253:8012/kyc-upload', { 
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Response from API:", data);

        setResponseData(data);
        return true;
      } else {
        alert("Failed to upload files.");
        return false;
      }
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("An error occurred while uploading.");
      return false;
    }
  };

  const handleUpload = async (files) => {
    const totalFiles = files.length;

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];

      // Convert file to base64 for persistent use
      const base64File = await convertFileToBase64(file);

      // Update state with base64 encoded file data
      setRecentUploads(prevUploads => {
        return prevUploads.map(upload =>
          upload.name === file.name ? { ...upload, base64: base64File } : upload
        );
      });

      // Simulate upload progress for each file
      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setRecentUploads(prevUploads => {
          const updated = prevUploads.map(upload =>
            upload.name === file.name ? { ...upload, progress } : upload
          );
          return updated;
        });
      }
    }

    const uploadSuccess = await uploadFiles(files);
    setRecentUploads(prevUploads => {
      const updated = prevUploads.map(upload =>
        ({ ...upload, uploading: !uploadSuccess })
      );
      return updated;
    });

    setUploadComplete(true);
    setSelectedFiles([]);
  };


  useEffect(() => {
    if (uploadComplete) {
      console.log("Navigating to /bsa_table with fileData: ", recentUploads);
  
      navigate('/kyc-table', { state: { apiData: responseData, fileData: recentUploads } });
    }
  }, [uploadComplete, recentUploads, responseData, navigate]);

  const handleFileVisualization = async (files) => {
    setIsVisualizationStarted(true); // Start visualization
    for (let i = 0; i < files.length; i++) {
      setVisualizationIndex(i); // Set which file is being visualized
      await new Promise(resolve => setTimeout(resolve, 1500)); // (simulate spinner)

      setRecentUploads(prevState => {
        const newState = [...prevState];
        newState[i].uploaded = true;
        return newState;
      });
    }
    setDropzoneBlurred(true); 
    setIsAnalyzing(true); 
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
        className={`file-box ${index === visualizationIndex ? "in-visualization" : ""}`} 
        style={{
          animationDelay: `${index * 0.5}s`, 
        }}
      >
        <div className="file-box-overlay">
          {index === visualizationIndex && !file.uploaded && ( 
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
        )} 
      </div>
    );
  };

  // Set up the Dropzone for folder uploads
  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/jpeg": [], "image/png": [], "image/gif": [], "application/pdf": [] },
    maxSize: 15 * 1024 * 1024,
    noClick: true,
    noKeyboard: true,
    onDrop: (acceptedFiles) => handleFileChange({ target: { files: acceptedFiles } }),
    directory: true, // This will allow the drop of folders
  });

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
          <p className="upload-header">KYC Match Accuracy</p>
          <div
            {...getRootProps()}
            className={`dropzone ${dropzoneBlurred ? 'blurred' : ''}`} 
            onClick={() => document.getElementById("folder-input").click()}
          >
            <input
              {...getInputProps()}
              style={{ display: "none" }}
              id="folder-input"
              type="file"
              webkitdirectory="true"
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
          {isAnalyzing && <div className="analyzing-text">Analyzing</div>} 
        </div>
      </div>
    </div>
  );
};

export default Kyc;