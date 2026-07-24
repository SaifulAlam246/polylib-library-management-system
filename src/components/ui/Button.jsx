/**
 * PolyLib - Button Component
 * Supports variants: primary, secondary, accent, outline, ghost, error, success, warning
 * Sizes: xs, sm, md, lg
 */

import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  icon: Icon = null,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    accent: 'btn-accent',
    outline: 'btn-outline btn-primary',
    ghost: 'btn-ghost',
    error: 'btn-error text-error-content',
    success: 'btn-success text-success-content',
    warning: 'btn-warning text-warning-content',
    info: 'btn-info text-info-content'
  };

  const sizeClasses = {
    xs: 'btn-xs text-xs',
    sm: 'btn-sm text-xs',
    md: 'btn-md text-sm',
    lg: 'btn-lg text-base'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled || isLoading}
      className={`btn ${variantClasses[variant] || 'btn-primary'} ${sizeClasses[size] || 'btn-md'} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="loading loading-spinner loading-xs"></span>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 mr-1.5" />}
          {children}
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 ml-1.5" />}
        </>
      )}
    </button>
  );
}
