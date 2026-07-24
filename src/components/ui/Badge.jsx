/**
 * PolyLib - Badge Component
 * Displays tags, statuses, and role labels with consistent styling.
 */

import React from 'react';

export default function Badge({
  children,
  variant = 'primary',
  size = 'md',
  outline = false,
  icon: Icon = null,
  className = ''
}) {
  const variantMap = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    accent: 'badge-accent',
    success: 'badge-success text-success-content',
    warning: 'badge-warning text-warning-content',
    error: 'badge-error text-error-content',
    info: 'badge-info text-info-content',
    neutral: 'badge-neutral',
    ghost: 'badge-ghost'
  };

  const sizeMap = {
    xs: 'badge-xs text-[10px]',
    sm: 'badge-sm text-xs',
    md: 'badge-md text-xs font-semibold',
    lg: 'badge-lg text-sm font-semibold'
  };

  return (
    <div
      className={`badge ${variantMap[variant] || 'badge-primary'} ${sizeMap[size] || 'badge-md'} ${outline ? 'badge-outline' : ''} gap-1.5 ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      <span>{children}</span>
    </div>
  );
}
