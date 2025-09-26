// src/components/ui/Button.jsx
const Button = ({ children, onClick }) => {
    return (
      <button
        onClick={onClick}
        className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
      >
        {children}
      </button>
    );
  };
  
  export default Button;
  