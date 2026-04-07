import React from 'react';

const Button = ({ onClick, text , className}) => {
  return (
    <div>
      <button className={`${className}`} onClick={onClick}>{text}</button>
    </div>
  );
}

export default Button;
