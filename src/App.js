// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import './App.css'; 
// import PrivateRoute from './components/PrivateRoute';
// import Sign_dashbrd from './components/Sign_dashbrd/Sign_dashbrd';
// import Sign_check from './components/Sign_check/Sign_check';
// import Dashboard from './components/Dashboard/Dashboard';
// import Login from './components/Login/Login';
// import Table from './components/cheque_result/cheque_result'
// import UploadPage from './components/cheque_dashbrd/cheque_dashbrd'
// import BSA_dashbrd from './components/BSA_dashbrd/BSA_dashbrd'
// import BSA_result from './components/BSA_Result/BSA_Result'
// import Kyc from './components/Kyc/Kyc_dashbrd'
// import Kyc_result from './components/Kyc_Result/Kyc_Result'

// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<Login />} />  
//         <Route path="/dashboard" element={<PrivateRoute component={Dashboard} />} />
//         <Route path="/signature" element={<PrivateRoute component={Sign_dashbrd} />} />
//         <Route path="/sign_table" element={<PrivateRoute component={Sign_check} />} />
//         <Route path="/cheque" element={<PrivateRoute component={UploadPage} />} />
//         <Route path="/table" element={<PrivateRoute component={Table} />} />
//         <Route path="/bsa" element={<PrivateRoute component={BSA_dashbrd} />} />
//         <Route path="/bsa_table" element={<PrivateRoute component={BSA_result} />} />
//         <Route path="/kyc" element={<PrivateRoute component={Kyc} />} />
//         <Route path="/kyc-table" element={<PrivateRoute component={Kyc_result} />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;




import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'; 
import PrivateRoute from './components/PrivateRoute';
import Sign_dashbrd from './components/Sign_dashbrd/Sign_dashbrd';
import Sign_check from './components/Sign_check/Sign_check';
import Dashboard from './components/Dashboard/Dashboard';
import Login from './components/Login/Login';
import Table from './components/cheque_result/cheque_result';
import UploadPage from './components/cheque_dashbrd/cheque_dashbrd';
import BSA_dashbrd from './components/BSA_dashbrd/BSA_dashbrd';
import BSA_result from './components/BSA_Result/BSA_Result';
import Kyc from './components/Kyc/Kyc_dashbrd';
import Kyc_result from './components/Kyc_Result/Kyc_Result';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />  
        <Route path="/dashboard" element={<PrivateRoute component={Dashboard} />} />
        <Route path="/signature" element={<PrivateRoute component={Sign_dashbrd} />} />
        <Route path="/sign_table" element={<PrivateRoute component={Sign_check} />} />
        <Route path="/cheque" element={<PrivateRoute component={UploadPage} />} />
        <Route path="/table" element={<PrivateRoute component={Table} />} />
        <Route path="/bsa" element={<PrivateRoute component={BSA_dashbrd} />} />
        <Route path="/bsa_table" element={<PrivateRoute component={BSA_result} />} />
        <Route path="/kyc" element={<PrivateRoute component={Kyc} />} />
        <Route path="/kyc-table" element={<PrivateRoute component={Kyc_result} />} /> 
      </Routes>
    </Router>
  );
}

export default App;
