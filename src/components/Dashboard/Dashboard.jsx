
import React, { useEffect, useState, useCallback } from "react";
import { Row, Col, Card } from "react-bootstrap";
import SignImage from '../../assets/pen (1).png';
import ChequeImage from "../../assets/cheque.png";
import BankImage from "../../assets/financial-presentation.png";
import KycImage from "../../assets/clipboard-1734429407184.png";
import axios from "axios";
import ArrowImg from "../../assets/right-arrow (2).png";
import { useNavigate } from "react-router-dom";
import './Dashboard.css';

const preloadImages = (images) => {
  images.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
};

const Slider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const slides = [
    {
      text: "Analyse Cheques Quickly with Precision",
      subheading:
        "Leverage Advanced Technology to Automate Cheque Verification, Saving Time and Reducing Errors",
      image: ChequeImage,
      backgroundColor: "#263238", 
      route: "/cheque",  // Add a route for each slide
    },
    {
      text: "Accurate, Real-time KYC Analysis",
      subheading:
        "Analyze Your KYC with Precision and Access Real-time Data to Ensure Compliance",
      image: KycImage,
      backgroundColor: "rgb(56, 36, 91)", 
      route: "/kyc",  // Define the route for this slide
    },
    {
      text: "In-Depth Bank Statement Analysis",
      subheading:
        "Gain Valuable Insights into Your Transactions with a Comprehensive Overview",
      image: BankImage,
      backgroundColor: "#0b5159", 
      route: "/bsa",  // Define the route for this slide
    },
    {
      text: "Advanced Signature Verification",
      subheading:
        "Utilize cutting-edge technology to ensure the authenticity of signatures.",
      image: SignImage,
      backgroundColor: "rgb(89, 73, 75)", 
      route: "/signature",  // Define the route for this slide
    },
  ];

  const nextSlide = useCallback(() => {
    setCurrentSlide((currentSlide + 1) % slides.length);
  }, [currentSlide, slides.length]);

  useEffect(() => {
    preloadImages([SignImage, ChequeImage, BankImage, KycImage, ArrowImg]);

    const interval = setInterval(() => {
      nextSlide();
    }, 9000);

    return () => clearInterval(interval);
  }, [nextSlide]);
  
  const handleLogout = async () => {
    try {
        const user_id = sessionStorage.getItem('user_id');
        const token = sessionStorage.getItem('token');  

        if (user_id && token) {  
            try {
                await axios.post(
                    'http://192.168.12.117:8020/audit/user/logout',
                    { user_id },
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`  
                        }
                    }
                );
            } catch (error) {
                console.error('Logout failed', error);
            }
        }

        // Clear session storage and navigate to home page
        sessionStorage.removeItem('user_id');
        sessionStorage.removeItem('access_token');
        navigate('/', { replace: true });
    } catch (error) {
        console.error('Logout failed:', error);
    }
  };

  useEffect(() => {
    preloadImages([SignImage, ChequeImage, BankImage, KycImage, ArrowImg]);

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
    <div className="slider-container">
     <div className="logout-button">
     <button onClick={handleLogout}>Logout</button>
     </div>
      <div
        className="slider-track"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`,
        }}
      >
        {slides.map((slide, index) => (
          <div
            className="slide"
            key={index}
            style={{
              backgroundColor: slide.backgroundColor, // Apply background color for entire slide
            }}
          >
            <div className="slide-content">
              <h2>{slide.text}</h2>
              <h3 className="subheading">{slide.subheading}</h3>
              <div className="start-button">
                {/* Pass the correct route for each slide */}
                <button onClick={() => navigate(slide.route)}>Get Started</button>
              </div>
            </div>
            <div className="slide-image">
              <img src={slide.image} alt={`Slide ${index + 1}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Dots */}
      <div className="slider-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`dot ${currentSlide === index ? "active" : ""}`}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};

function Dashboard() {
  const navigate = useNavigate();
  // Handle Redirect when card is clicked
  const handleCardClick = (url) => {
    navigate(url);
  };

  // useEffect(() => {
  //   // Disable back and forward navigation
  //   window.history.pushState(null, '', window.location.href);
    
  //   const popStateHandler = () => {
  //     window.history.pushState(null, '', window.location.href);
  //   };

  //   // Add popstate event listener
  //   window.addEventListener('popstate', popStateHandler);

  //   // Cleanup listener when the component unmounts
  //   return () => {
  //     window.removeEventListener('popstate', popStateHandler);
  //   };
  // }, []);

  return (
    <div className="dashboard-container"> 
      <div className="dashboard-content">
        <Slider />
  
        {/* Cards Section */}
        <Row className="d-flex justify-content-around align-items-center g-1">
          <Col md={3} className="d-flex justify-content-center mt-2 mb-2">
            <Card className="dashboard-card" onClick={() => handleCardClick("/signature")}>
              <Card.Body>
                <div className="card-text-container">
                  <Card.Title>Signature Verification</Card.Title>
                  <Card.Text>Verify signature authenticity</Card.Text>
                  <div>
                    <img className="image-arrow" src={ArrowImg} alt="arrow"/>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="d-flex justify-content-center mt-2 mb-2">
            <Card className="dashboard-card" onClick={() => handleCardClick("/cheque")}>
              <Card.Body>
                <div className="card-text-container">
                  <Card.Title>Cheque Analysis</Card.Title>
                  <Card.Text>Analyser for cheque validation.</Card.Text>
                  <div>
                    <img className="image-arrow" src={ArrowImg} alt="arrow"/>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="d-flex justify-content-center mt-2 mb-2">
            <Card className="dashboard-card" onClick={() => handleCardClick("/bsa")}>
              <Card.Body>
                <div className="card-text-container">
                  <Card.Title>Bank Statement Analysis</Card.Title>
                  <Card.Text>Automated financial insights</Card.Text>
                  <div>
                    <img className="image-arrow" src={ArrowImg} alt="arrow"/>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="d-flex justify-content-center mt-2 mb-2">
            <Card className="dashboard-card" onClick={() => handleCardClick("/kyc")}>
              <Card.Body>
                <div className="card-text-container">
                  <Card.Title>KYC</Card.Title>
                  <Card.Text>Identity proof analysis</Card.Text>
                  <div>
                    <img className="image-arrow" src={ArrowImg} alt="arrow"/>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Dashboard;




