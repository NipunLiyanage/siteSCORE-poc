'use client';

import { useState, useEffect } from 'react';

interface BrandPanelProps {
  company: string;
  brand: string;
  product: string;
  tagline: string;
  isEditable: boolean;
  onTaglineChange?: (newTagline: string) => void;
  isAgentGenerated?: boolean;
  label?: string;
}

export default function BrandPanel({
  company,
  brand,
  product,
  tagline,
  isEditable,
  onTaglineChange,
  isAgentGenerated = false,
  label = 'Tagline',
}: BrandPanelProps) {
  const [editedTagline, setEditedTagline] = useState(tagline);
  const [isEditing, setIsEditing] = useState(false);

  // Sync local state with prop changes
  useEffect(() => {
    setEditedTagline(tagline);
  }, [tagline]);

  const handleSave = () => {
    onTaglineChange?.(editedTagline);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTagline(tagline);
    setIsEditing(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm h-[400px] flex flex-col">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{company}</p>
          <h3 className="mt-1 text-xl font-semibold text-slate-900">{brand}</h3>
          <p className="text-sm text-slate-500">Product: {product}</p>
        </div>
        {isEditable && (
          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
            My Brand
          </span>
        )}
        {isAgentGenerated && (
          <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
            Agent Retrieved
          </span>
        )}
      </div>

      {/* Tagline Section */}
      <div className="flex-1 flex flex-col">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          {!isEditing && isEditable && (
            <button
              onClick={() => setIsEditing(true)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Edit
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="flex-1 flex flex-col gap-2">
            <textarea
              value={editedTagline}
              onChange={(e) => setEditedTagline(e.target.value)}
              className="w-full flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm leading-6 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              rows={2}
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-sm font-medium leading-6 text-slate-900">
              {editedTagline}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
