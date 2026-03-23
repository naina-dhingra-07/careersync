import React, { useState } from 'react';
import { Briefcase, MapPin, DollarSign, Clock, CheckCircle, Mail } from 'lucide-react';
import EmailGeneratorModal from './EmailGeneratorModal';

const JobCard = ({ job }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all p-6 flex flex-col h-full relative overflow-hidden group">
        
        {/* Decorative Top Line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"></div>

        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-black text-gray-900 leading-tight">{job.title}</h3>
            <div className="text-md font-bold text-blue-600 mt-1">{job.company}</div>
          </div>
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-md border border-blue-100">
            {job.careerCategory}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-y-2 mb-4">
          <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
            <MapPin size={16} className="text-gray-400" /> {job.location}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
            <DollarSign size={16} className="text-gray-400" /> {job.salary || 'Competitive'}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
            <Clock size={16} className="text-gray-400" /> {job.type}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
            <Briefcase size={16} className="text-gray-400" /> {job.experienceLevel}
          </div>
          {job.companyEmail && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium col-span-2">
              <Mail size={16} className="text-gray-400" /> {job.companyEmail}
            </div>
          )}
        </div>

        <div className="mb-6 flex-grow">
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
            {job.description}
          </p>
        </div>

        <div className="mb-6">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <CheckCircle size={12} /> Required Skills
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {job.requiredSkills?.slice(0, 4).map((skill, i) => (
              <span key={i} className="px-2 py-1 bg-gray-50 text-gray-600 text-xs font-semibold rounded border border-gray-200">
                {skill}
              </span>
            ))}
            {job.requiredSkills?.length > 4 && (
              <span className="px-2 py-1 bg-gray-50 text-gray-400 text-xs font-bold rounded">
                +{job.requiredSkills.length - 4}
              </span>
            )}
          </div>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full mt-auto py-3 bg-gray-50 group-hover:bg-blue-600 text-gray-600 group-hover:text-white border border-gray-200 group-hover:border-blue-600 rounded-lg font-bold transition-all text-sm shadow-sm"
        >
          Generate AI Application
        </button>
      </div>

      {isModalOpen && <EmailGeneratorModal job={job} onClose={() => setIsModalOpen(false)} />}
    </>
  );
};

export default JobCard;
