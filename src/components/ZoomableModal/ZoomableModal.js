import React, { useState, useRef, useCallback, useLayoutEffect } from 'react';
import './ZoomableModal.css';

const ZoomableModal = ({ imageUrl, onClose }) => {
    const [scale, setScale] = useState(1);
    const translate = useRef({ x: 0, y: 0 });
    const modalPosition = useRef({ x: 0, y: 0 });
    const modalSize = useRef({ width: '80%', height: '80%' });
    const startCoords = useRef({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);

    // Calculate the center position of the modal after it's rendered
    useLayoutEffect(() => {
        const modalElement = document.querySelector('.modal-content');
        const centerX = (window.innerWidth - modalElement.offsetWidth) / 2;
        const centerY = (window.innerHeight - modalElement.offsetHeight) / 2;
        modalPosition.current = { x: centerX, y: centerY };
    }, []); // This runs once after the modal is mounted

    const handleWheel = useCallback((e) => {
        e.preventDefault();
        const scaleChange = e.deltaY * -0.01;
        setScale((prevScale) => Math.max(1, Math.min(prevScale + scaleChange, 3)));
    }, []);

    const handleMouseDown = useCallback((e, type) => {
        e.stopPropagation();
        if (type === 'drag') {
            setIsDragging(true);
        } else if (type === 'resize') {
            setIsResizing(true);
        }
        startCoords.current = { x: e.clientX, y: e.clientY };
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (isDragging) {
            const dx = e.clientX - startCoords.current.x;
            const dy = e.clientY - startCoords.current.y;
            modalPosition.current = {
                x: modalPosition.current.x + dx,
                y: modalPosition.current.y + dy,
            };
            startCoords.current = { x: e.clientX, y: e.clientY };
        }

        if (isResizing) {
            const dx = e.clientX - startCoords.current.x;
            const dy = e.clientY - startCoords.current.y;
            modalSize.current = {
                width: `calc(${modalSize.current.width} + ${dx}px)`,
                height: `calc(${modalSize.current.height} + ${dy}px)`,
            };
            startCoords.current = { x: e.clientX, y: e.clientY };
        }
    }, [isDragging, isResizing]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
        setIsResizing(false);
    }, []);

    return (
        <div
            className="modal-overlay"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            <div
                className="modal-content"
                onMouseDown={(e) => handleMouseDown(e, 'drag')}
            >
                <img
                    src={imageUrl}
                    alt="Zoomable"
                    onMouseDown={(e) => e.stopPropagation()}
                    onWheel={handleWheel}
                />
                <button className="close" onClick={onClose}>&times;</button>
                <div
                    className="resize-handle"
                    onMouseDown={(e) => handleMouseDown(e, 'resize')}
                ></div>
            </div>
        </div>
    );
};

export default ZoomableModal;
