import React from 'react';

/**
 * EmailGenerator — standalone page/route stub.
 * The full implementation lives in EmailGeneratorModal.jsx (triggered from JobCard).
 * This file is a placeholder so any direct imports do not crash the app.
 */
const EmailGenerator = () => {
  return (
    <div className="flex items-center justify-center min-h-[200px] bg-gray-50 rounded-xl border border-dashed border-gray-300">
      <p className="text-gray-400 font-medium">
        Use the &quot;Generate Email&quot; button on a job card to open the email generator.
      </p>
    </div>
  );
};

export default EmailGenerator;
