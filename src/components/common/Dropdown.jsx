import React from 'react';

const Dropdown = ( {value, onChange, options}) => {
  return (
    <div>
      <select value={value} onChange={onChange} className="">
        {options.map((option) => (
          <option value={option.value} key={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

export default Dropdown;
