import React from 'react';
import './Preview.css'; 

function Preview({ files, currentFileIndex, onFileSelect }) {
    const file = files[currentFileIndex];
    const fileData = file?.base64;
    const fileName = file?.name;

    const renderPreview = () => {
        if (!fileData) return <p>No file selected</p>;

        const fileType = fileData.split(';')[0].split(':')[1];

        if (fileType === 'application/pdf') {
            return <embed src={fileData} type="application/pdf" width="100%" height="600px" />;
        }

        if (fileType.startsWith('image/')) {
            return <img src={fileData} alt={fileName} width="100%" />;
        }

        return <p>Unsupported file type</p>;
    };

    return (
        <div className="preview-part">
            {/* Preview Box */}
            <div className="preview-box">
                <h3 className="preview-title">Preview of {fileName}</h3>
                <div className="file-preview">{renderPreview()}</div>
            </div>

            {/* File Icons */}
            <div className="file-iconss">
                {files.map((file, index) => (
                    <div
                        key={index}
                        className={`file-icons ${currentFileIndex === index ? 'active' : ''}`}
                        onClick={() => onFileSelect(index)}
                    >
                        <img src={file.base64} alt={file.name} className="file-icon-img" />
                        <p className="file-icons-name">{file.name}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Preview;
