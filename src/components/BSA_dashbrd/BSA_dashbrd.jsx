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

function BSA() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [recentUploads, setRecentUploads] = useState([]);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [visualizationIndex, setVisualizationIndex] = useState(0);
  const [dropzoneBlurred, setDropzoneBlurred] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showMoreFiles, setShowMoreFiles] = useState(false);
  const [isVisualizationStarted, setIsVisualizationStarted] = useState(false);
  const [batchId, setBatchId] = useState(null);
  const navigate = useNavigate();

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files).filter(file => {
      const isValid = file.type === "application/pdf" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      if (!isValid) {
        console.warn("File not supported:", file);
      }
      return isValid;
    });

    setSelectedFiles(files);

    // Convert files to base64 and update the recentUploads state
    const newUploads = files.map(file => ({
      name: file.name,
      progress: 0,
      uploading: true,
      file: file,
    }));

    setRecentUploads(newUploads);
    handleUpload(files);
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const uploadFiles = async (files) => {
    handleFileVisualization(files);
    const formData = new FormData();
    
    // Use different field name for multiple files
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      // Use the new multiple upload endpoint
      const response = await fetch('http://192.168.7.57:8015/upload-multiple-pdf', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Multiple PDF Response:", data);
        setResponseData(data);
        setBatchId(data.batch_id);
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
    if (uploadComplete && responseData) {
      console.log("Navigating to /bsa_table with multiple PDF data:", responseData);
      
      navigate('/bsa_table', { 
        state: { 
          multiPdfData: responseData, 
          fileData: recentUploads,
          batchId: batchId
        } 
      });
    }
  }, [uploadComplete, recentUploads, responseData, navigate, batchId]);
  
  const handleFileVisualization = async (files) => {
    setIsVisualizationStarted(true);
    for (let i = 0; i < files.length; i++) {
      setVisualizationIndex(i);
      await new Promise(resolve => setTimeout(resolve, 1500));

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

  useEffect(() => {
    // Disable back and forward navigation
    window.history.pushState(null, '', window.location.href);
    
    const popStateHandler = () => {
      window.history.pushState(null, '', window.location.href);
    };

    window.addEventListener('popstate', popStateHandler);

    return () => {
      window.removeEventListener('popstate', popStateHandler);
    };
  }, []);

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
          <p className="upload-header">Bank Statement Analysis - Multiple PDFs</p>
          <div
            {...useDropzone({
              accept: { "image/jpeg": [], "image/png": [], "image/gif": [], "application/pdf": [] },
              maxSize: 15 * 1024 * 1024,
              noClick: true,
              noKeyboard: true,
            })}
            className={`dropzone ${dropzoneBlurred ? 'blurred' : ''}`}
            onClick={() => document.getElementById("file-input").click()}
          >
            <input
              type="file"
              id="file-input"
              multiple
              style={{ display: "none" }}
              onChange={handleFileChange}
              disabled={isVisualizationStarted} 
            />
            <div className="dropzone-content">
              <img src={uploadImg} alt="Upload" className="upload-icon" />
              <p className="drag-text">Drag & Drop Multiple PDFs</p>
              <p className="browse-text">Or Select multiple files to upload</p>
            </div>
          </div>
        </div>
  
        <div className="file-grid-wrapper">
          {recentUploads.length > 0 && (
            <div className="file-grid">
              {recentUploads.slice(0, 6).map(renderFileBox)}
              {recentUploads.length > 6 && (
                <div className="file-box more-files">
                  <span>+{recentUploads.length - 6}</span>
                </div>
              )}
            </div>
          )}
          {isAnalyzing && <div className="analyzing-text">Analyzing Multiple PDFs</div>}
        </div>
      </div>
    </div>
  );
}
  
export default BSA;