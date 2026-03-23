import React from 'react';

/**
 * TemplatePreview — renders a scaled-down, read-only preview of a resume template.
 * Currently a placeholder to prevent import crashes.
 * To implement: import the desired template component and render it inside a scaled wrapper.
 */
const TemplatePreview = ({ templateName = 'modern', data = {} }) => {
  return (
    <div className="w-full h-48 flex items-center justify-center bg-gray-100 border border-gray-200 rounded-lg text-gray-400 text-sm font-medium">
      Preview: <span className="ml-1 font-bold capitalize text-gray-600">{templateName}</span>
    </div>
  );
};

export default TemplatePreview;
