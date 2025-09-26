import React, { useState, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import './Dashboard.css';

// Widget component that can be dragged
const Widget = ({ id, title, children, index, moveWidget, size }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'widget',
    item: { id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const [, drop] = useDrop(() => ({
    accept: 'widget',
    hover: (item) => {
      if (item.index !== index) {
        moveWidget(item.index, index);
        item.index = index;
      }
    },
  }));

  return (
    <div 
      ref={(node) => drag(drop(node))} 
      className={`widget ${isDragging ? 'dragging' : ''} ${size || ''}`}
    >
      <div className="widget-header">
        <h3>{title}</h3>
        <span className="drag-handle">⋮⋮</span>
      </div>
      <div className="widget-content">
        {children}
      </div>
    </div>
  );
};

// Financial Summary Widget
// Updated Financial Summary Widget - shows combined totals within same box for multiple statements
const FinancialSummary = ({ data, combinedData = null }) => (
  <div className="financial-summary-unified">
    <div className="summary-header">
      <h4>{combinedData ? "Current Statement" : "Financial Summary"}</h4>
    </div>
    <div className="financial-metrics">
      <div className="metric credit">
        <div className="metric-icon">↗️</div>
        <div className="metric-data">
          <span className="metric-label">Credit</span>
          <span className="metric-value">₹{parseFloat(data.totalCredit).toLocaleString()}</span>
        </div>
      </div>
      <div className="metric-divider"></div>
      <div className="metric debit">
        <div className="metric-icon">↘️</div>
        <div className="metric-data">
          <span className="metric-label">Debit</span>
          <span className="metric-value">₹{parseFloat(data.totalDebit).toLocaleString()}</span>
        </div>
      </div>
    </div>
    
    {/* Combined totals section - only shows for multiple statements */}
    {combinedData && (
      <div className="combined-section">
        <div className="combined-header-small">
          <span className="combined-title">Combined ({combinedData.fileCount} files)</span>
        </div>
        <div className="combined-metrics-small">
          <div className="combined-item">
            <span className="combined-label">Total Credit:</span>
            <span className="combined-value credit">₹{parseFloat(combinedData.totalCredit).toLocaleString()}</span>
          </div>
          <div className="combined-item">
            <span className="combined-label">Total Debit:</span>
            <span className="combined-value debit">₹{parseFloat(combinedData.totalDebit).toLocaleString()}</span>
          </div>
        </div>
      </div>
    )}
  </div>
);
// Updated User Details Widget with the actual structure from the API
const UserDetails = ({ user, statementPeriod }) => (
  <div className="user-details">
    <div className="user-avatar">
      {user["CUSTOMER NAME"] ? user["CUSTOMER NAME"].charAt(0) : "U"}
    </div>
    <div className="user-info">
      <h4>{user["CUSTOMER NAME"] || "User"}</h4>
      <div className="user-details-grid">
        <div className="user-detail-item">
          <span className="detail-label">Account No</span>
          <span className="detail-value">{user["ACCOUNT NO"] || "N/A"}</span>
        </div>
        <div className="user-detail-item">
          <span className="detail-label">Customer ID</span>
          <span className="detail-value">{user["CUSTOMER ID"] || "N/A"}</span>
        </div>
        <div className="user-detail-item">
          <span className="detail-label">Statement Period</span>
          <span className="detail-value">{statementPeriod || "N/A"} months</span>
        </div>
        <div className="user-detail-item">
          <span className="detail-label">Account Type</span>
          <span className="detail-value role-badge">{user["ACCOUNT TYPE"] || "N/A"}</span>
        </div>
        <div className="user-detail-item address-item">
          <span className="detail-label">Address</span>
          <span className="detail-value">{user["COMMUNICATION ADDRESS"] || "N/A"}</span>
        </div>
      </div>
    </div>
  </div>
);

// Average Salary Widget - Modified to be smaller
const AverageSalary = ({ avgSalary }) => (
  <div className="avg-salary compact">
    <div className="salary-icon pulse">💰</div>
    <div className="salary-info">
      <h4>Average Monthly Salary</h4>
      <p className="salary-amount">₹{parseFloat(avgSalary).toLocaleString()}</p>
    </div>
  </div>
);

// Updated Fraud Check Widget with actual API call for download
const FraudCheck = ({ riskScore = 28, userData }) => {
  const [downloading, setDownloading] = useState(false);
  
  const getScoreColor = (score) => {
    if (score <= 30) return "#10b981"; // Low risk - green
    if (score <= 70) return "#f59e0b"; // Medium risk - yellow
    return "#ef4444"; // High risk - red
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      
      // Generate a filename based on user account number or customer ID if available
      const fileName = userData && (userData["ACCOUNT NO"] || userData["CUSTOMER ID"]) 
        ? `fraud_report_${userData["ACCOUNT NO"] || userData["CUSTOMER ID"]}.pdf`
        : `fraud_report_${new Date().getTime()}.pdf`;

      const downloadUrl = 'http://192.168.7.57:8015/download';
 
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setDownloading(false);
    } catch (error) {
      console.error('Error downloading fraud report:', error);
      alert('Failed to download fraud report. Please try again later.');
      setDownloading(false);
    }
  };

  return (
    <div className="fraud-check">
      <div className="fraud-status">
        <div 
          className="risk-score" 
          style={{ 
            color: getScoreColor(riskScore),
            borderColor: getScoreColor(riskScore)
          }}
        >
          <span className="score-value">{riskScore}</span>
          <span className="score-label">Risk Score</span>
        </div>
        <div className="fraud-details">
          <h4>Fraud Assessment</h4>
          <p className="fraud-result">
            {riskScore <= 30 ? "Low Risk" : riskScore <= 70 ? "Medium Risk" : "High Risk"}
          </p>
        </div>
      </div>
      <button 
        className={`download-report ${downloading ? 'downloading' : ''}`} 
        onClick={handleDownload}
        disabled={downloading}
      >
        <span className="download-icon">{downloading ? '⏳' : '📄'}</span>
        {downloading ? 'Downloading...' : 'Download Fraud Report'}
      </button>
    </div>
  );
};

// Expense Distribution Widget
const ExpenseDistribution = ({ transactions }) => {
  const total = transactions.reduce((sum, item) => sum + item.value, 0);
  
  // Enhanced colors for pie chart
  const COLORS = ['#4361ee', '#3a0ca3', '#7209b7', '#f72585', '#4cc9f0'];
  
  return (
    <div className="expense-distribution">
      <h4 className="chart-title">Monthly Expenses</h4>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Pie
              data={transactions}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {transactions.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => `${value.toLocaleString()}`} 
              contentStyle={{ 
                borderRadius: '8px', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: 'none'
              }} 
            />
            <Legend 
              layout="vertical" 
              verticalAlign="middle" 
              align="right"
              iconType="circle"
              iconSize={10}
              formatter={(value, entry, index) => {
                const percent = (entry.payload.value / total * 100).toFixed(1);
                return <span style={{ color: '#333', fontSize: '12px' }}>{value} ({percent}%)</span>;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = ({ financialData }) => {
  const [loading, setLoading] = useState(true);
  
  // Updated Widget configuration - now with 5 widgets including Fraud Check
const [widgets, setWidgets] = useState([
    { id: 'user', title: 'Account Information', component: UserDetails, size: 'large-widget' },
    { id: 'expenses', title: 'Expense Distribution', component: ExpenseDistribution, size: 'large-widget' },
    { id: 'financial', title: 'Financial Summary', component: FinancialSummary, size: 'small-widget' },
    { id: 'salary', title: 'Average Salary', component: AverageSalary, size: 'quarter-widget' },
    { id: 'fraud', title: 'Fraud Check', component: FraudCheck, size: 'quarter-widget' }
]);
  // Function to move widgets (for drag and drop)
  const moveWidget = (fromIndex, toIndex) => {
    const updatedWidgets = [...widgets];
    const [movedWidget] = updatedWidgets.splice(fromIndex, 1);
    updatedWidgets.splice(toIndex, 0, movedWidget);
    setWidgets(updatedWidgets);
  };

  // Simulate loading for smoother UX
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="dashboard-container">
        <div className="widgets-container">
          {widgets.map((widget, index) => (
            <Widget
              key={widget.id}
              id={widget.id}
              title={widget.title}
              index={index}
              moveWidget={moveWidget}
              size={widget.size}
            >
            {widget.id === 'financial' && <FinancialSummary 
    data={{
      totalCredit: financialData?.totalCredit || 0,
      totalDebit: financialData?.totalDebit || 0
    }}
    combinedData={financialData?.fileCount > 1 ? {
      totalCredit: financialData?.combinedCredit || 0,
      totalDebit: financialData?.combinedDebit || 0,
      fileCount: financialData?.fileCount || 1
    } : null}
/>}
              {widget.id === 'user' && <UserDetails user={financialData?.userData || {}} statementPeriod={financialData?.statement_period || "N/A"}/>}
              {widget.id === 'salary' && <AverageSalary avgSalary={financialData?.avgSalary || 0} />}
              {widget.id === 'expenses' && <ExpenseDistribution transactions={financialData?.transactions || []} />}
              {widget.id === 'fraud' && <FraudCheck 
                riskScore={financialData?.riskScore || 30} 
                userData={financialData?.userData || {}}
              />}
            </Widget>
          ))}
        </div>
      </div>
    </DndProvider>
  );
};

export default Dashboard;