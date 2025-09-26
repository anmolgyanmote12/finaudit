import React from 'react';
import Zoom from 'react-medium-image-zoom'; // To handle image zooming functionality
import 'react-medium-image-zoom/dist/styles.css';
import './ZoomModal_Sign.css'; // Import the corresponding CSS file

const ZoomableModal = ({ imageUrl, onClose }) => {
    return (
        <div className="zoomable-modal-overlay" onClick={onClose}>
            <div className="zoomable-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h5>Image Zoom View</h5>
                    <button className="close-button" onClick={onClose}>X</button>
                </div>
                <div className="zoomable-image-container">
                    <div className="zoomable-image-box">
                        <Zoom>
                            <img
                                src={imageUrl?.chequeImage}
                                alt="Cheque"
                                className="zoomable-modal-image"
                            />
                        </Zoom>
                    </div>
                    <div className="zoomable-image-box">
                        <Zoom>
                            <img
                                src={imageUrl?.originalImage}
                                alt="Original"
                                className="zoomable-modal-image"
                            />
                        </Zoom>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ZoomableModal;
