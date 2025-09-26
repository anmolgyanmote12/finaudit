
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import CryptoJS from 'crypto-js';
import axios from 'axios';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import './Login.css';

 const secretKey = 'msoe837%)ks&!6eb';
 const ivKey = 'p10Cu&@m3idh9so5';
 
 const Login = () => {
   const [credentials, setCredentials] = useState({ username: '', password: '' });
   const [loginError, setLoginError] = useState('');
   const [rememberMe, setRememberMe] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const navigate = useNavigate();
 
   useEffect(() => {
     // Load username and password from cookies if they are saved
     const storedUsername = Cookies.get('username');
     const storedPassword = Cookies.get('password');
 
     if (storedUsername) {
       setCredentials({ ...credentials, username: storedUsername, password: storedPassword });
       setRememberMe(true);  // Check the "Remember Me" option if cookies are set
     }
   }, []);
 
   const handleInputChange = (e) => {
     const { name, value } = e.target;
     setCredentials({ ...credentials, [name]: value });
   };
 
   const handleCheckboxChange = () => {
     setRememberMe(!rememberMe);
   };
 
   const togglePasswordVisibility = () => {
     setShowPassword(!showPassword);
   };
 
   const encrypt = (password) => {
     let salt = createSalt();
     password = salt + password;
 
     const key = CryptoJS.enc.Utf8.parse(secretKey);
     const iv = CryptoJS.enc.Utf8.parse(ivKey);
     const encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(password), key, {
       keySize: 128 / 8,
       iv: iv,
       mode: CryptoJS.mode.CBC,
       padding: CryptoJS.pad.Pkcs7,
     });
 
     return encrypted.toString();
   };
 
   const createSalt = () => {
     let length = 24;
     const randomChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*';
     let result = '';
     for (let i = 0; i < length; i++) {
       result += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
     }
     return new Date().getTime() + result;
   };
 
   const handleLogin = async (e) => {
     e.preventDefault();
 
     if (!credentials.username || !credentials.password) {
       setLoginError("Please fill in both fields.");
       return;
     }
 
     // Encrypt the password before sending to backend
     const encryptedPassword = encrypt(credentials.password.trim());
 
     const user = {
       userId: credentials.username.trim(),
       password: encryptedPassword,
     };
 
     try {
       const response = await axios.post('http://192.168.12.117:8020/audit/user/login', user);
 
       if (response.status === 200) {
         const { Access_Token, Refresh_Token, user } = response.data;
         console.log(response); // Check if response exists
         console.log(response.data); // Check if data exists
         console.log(response.data.user_id); // Will fail if response.data is undefined

         sessionStorage.setItem('user_id', user.user_id);
         sessionStorage.setItem('token', Access_Token);
         sessionStorage.setItem('refresh-token', Refresh_Token);
      
         // Save credentials to cookies if 'Remember Me' is checked
         if (rememberMe) {
           Cookies.set('username', credentials.username, { expires: 7 });
           Cookies.set('password', credentials.password, { expires: 7 }); // Save the password in plaintext
         } else {
           Cookies.remove('username');
           Cookies.remove('password');
         }
 
         // Prevent going back to login after successful login
         window.history.pushState(null, '', '/dashboard');
 
         navigate('/dashboard');
       } else {
         setLoginError("Invalid credentials.");
       }
     } catch (error) {
       console.error("Login failed", error);
       setLoginError("An error occurred. Please try again.");
     }
   };
 
   return (
     <div className="login-container">
       <div className="login-card">
         <div className="login-left-gradient">
           <img src={require('../../assets/editable-svg.png')} alt="Logo" className="gradient-image" />
         </div>
 
         <div className="login-right">
           <h1 className="login-title">LOGIN</h1>
           <form onSubmit={handleLogin} autoComplete="off">
             <div className="form-group">
               <input
                 type="text"
                 name="username"
                 value={credentials.username}
                 onChange={handleInputChange}
                 required
                 placeholder=" "
                 className="form-input"
               />
               <label className="form-label">Username</label>
             </div>
             <div className="form-group">
               <input
                 type={showPassword ? 'text' : 'password'}
                 name="password"
                 value={credentials.password}
                 onChange={handleInputChange}
                 required
                 placeholder=" "
                 className="form-input"
               />
               <span className="password-toggle" onClick={togglePasswordVisibility}>
                 {showPassword ? <FaEye /> : <FaEyeSlash />}
               </span>
               <label className="form-label">Password</label>
             </div>
             <div className="remember">
               <input
                 className="remember-checkbox"
                 type="checkbox"
                 checked={rememberMe}
                 onChange={handleCheckboxChange}
               />
               <span>Remember Me</span>
             </div>
             <button type="submit" className="btn-login">Sign In</button>
             {/* <p
              className='flex items-center cursor-pointer text-base py-3 text-black hover:text-blue-500'
              onClick={() => navigate('/forgot-password')}>
              Forgot Password?
            </p> */}
           </form>
           {loginError && <p className="error-message">{loginError}</p>}
         </div>
       </div>
     </div>
   );
 };
 
 export default Login;
 
