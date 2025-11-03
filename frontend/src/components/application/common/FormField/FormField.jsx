// src/components/common/FormField/FormField.jsx
import React, { useState } from 'react';

export const FormField = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
  icon,
  options = [],
  validation = null,
  ...rest
}) => {
  const [touched, setTouched] = useState(false);
  
  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(name, newValue);
    
    if (validation && touched) {
      validation(name, newValue);
    }
  };
  
  const handleBlur = () => {
    setTouched(true);
    if (validation) {
      validation(name, value);
    }
  };

  const fieldClasses = [
    'form-field-input',
    error && touched && 'error',
    disabled && 'disabled',
    icon && 'has-icon'
  ].filter(Boolean).join(' ');

  const renderInput = () => {
    if (type === 'select') {
      return (
        <select
          className={fieldClasses}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={disabled}
          {...rest}
        >
          <option value="">{placeholder || 'Seleccionar...'}</option>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }
    
    if (type === 'textarea') {
      return (
        <textarea
          className={fieldClasses}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          {...rest}
        />
      );
    }
    
    return (
      <input
        type={type}
        className={fieldClasses}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        {...rest}
      />
    );
  };

  return (
    <div className="form-field">
      {label && (
        <label className="form-field-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      
      <div className="form-field-wrapper">
        {icon && <span className="form-field-icon">{icon}</span>}
        {renderInput()}
      </div>
      
      {hint && !error && (
        <small className="form-field-hint">{hint}</small>
      )}
      
      {error && touched && (
        <small className="form-field-error">{error}</small>
      )}
    </div>
  );
};
export default FormField;