import React from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Animated checkbox component
 * From Uiverse.io by kyle1dev - Modified for React/TypeScript
 */
const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  name,
  required = false,
  disabled = false,
  className = '',
}) => {
  return (
    <label className={`ios-checkbox ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        name={name}
        required={required}
        disabled={disabled}
      />
      <div className="checkbox-wrapper">
        <div className="checkbox-bg"></div>
        <svg fill="none" viewBox="0 0 24 24" className="checkbox-icon">
          <path
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeWidth="3"
            stroke="currentColor"
            d="M4 12L10 18L20 6"
            className="check-path"
          />
        </svg>
      </div>
    </label>
  );
};

export default Checkbox;
