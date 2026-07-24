/**
 * PolyLib - Skeleton Loaders Component
 */

import React from 'react';

export function BookCardSkeleton() {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden animate-pulse">
      <div className="h-48 bg-base-300 w-full"></div>
      <div className="card-body p-5 space-y-3">
        <div className="h-5 bg-base-300 rounded w-3/4"></div>
        <div className="h-3 bg-base-200 rounded w-1/2"></div>
        <div className="h-4 bg-base-200 rounded w-full my-2"></div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="h-8 bg-base-300 rounded-lg"></div>
          <div className="h-8 bg-base-300 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
}

export function TableRowSkeleton({ rows = 4 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, idx) => (
        <tr key={idx} className="animate-pulse">
          <td className="p-4"><div className="h-4 bg-base-300 rounded w-32"></div></td>
          <td className="p-4"><div className="h-4 bg-base-200 rounded w-24"></div></td>
          <td className="p-4"><div className="h-4 bg-base-200 rounded w-20"></div></td>
          <td className="p-4"><div className="h-6 bg-base-300 rounded-full w-16"></div></td>
          <td className="p-4"><div className="h-8 bg-base-200 rounded-lg w-20"></div></td>
        </tr>
      ))}
    </>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card bg-base-100 border border-base-300 p-5 animate-pulse space-y-3">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="h-3 bg-base-200 rounded w-24"></div>
          <div className="h-8 bg-base-300 rounded w-20"></div>
        </div>
        <div className="w-10 h-10 bg-base-300 rounded-xl"></div>
      </div>
      <div className="h-3 bg-base-200 rounded w-32 mt-2"></div>
    </div>
  );
}
