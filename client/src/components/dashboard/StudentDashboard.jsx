import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import SkillGapAnalyzer from './SkillGapAnalyzer';
import ResumeAnalyzer from '../resume/ResumeAnalyzer';
import ResumeBuilder from '../resume/ResumeBuilder';
import JobListings from '../jobs/JobListings';
import ChatInterface from '../chat/ChatInterface';
import api from '../../utils/api';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('skills');
  const [mentor, setMentor] = useState(null);

  useEffect(() => {
    if (!user?.assignedTeacher) return;
    const teacherId = typeof user.assignedTeacher === 'object'
      ? user.assignedTeacher._id
      : user.assignedTeacher;
    api.get(`/auth/teachers`).then((res) => {
      const found = res.data?.teachers?.find((t) => t._id === teacherId);
      if (found) setMentor(found);
    }).catch(() => {});
  }, [user]);

  if (user?.role !== 'student') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center p-8 bg-white shadow rounded-lg max-w-sm">
          <h2 className="text-red-500 text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-gray-600">You must be logged in as a student to view this dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Dashboard Header */}
        <header className="mb-8 p-6 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Hi, {user.name}! 👋
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
              Ready to track your progress and level up your career skills?
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 self-start">
            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('skills')}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === 'skills' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Skill Analyzer
              </button>
              <button 
                onClick={() => setActiveTab('resume-analyzer')}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === 'resume-analyzer' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Resume ATS
              </button>
              <button 
                onClick={() => setActiveTab('resume-builder')}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === 'resume-builder' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Resume Builder
              </button>
              <button 
                onClick={() => setActiveTab('jobs')}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === 'jobs' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Job Board
              </button>
              <button 
                onClick={() => setActiveTab('chat')}
                className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === 'chat' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Messages
              </button>
            </div>
            
            <button 
              onClick={logout}
              className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 rounded-lg font-bold text-sm transition-all shadow-sm"
            >
              Log Out
            </button>
          </div>
        </header>

        {/* Main Content Areas */}
        <div className="space-y-8">
          
          {activeTab === 'skills' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SkillGapAnalyzer />
            </section>
          )}

          {activeTab === 'resume-analyzer' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <ResumeAnalyzer />
            </section>
          )}

          {activeTab === 'resume-builder' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <ResumeBuilder />
            </section>
          )}

          {activeTab === 'jobs' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <JobListings />
            </section>
          )}

          {activeTab === 'chat' && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <ChatInterface
                initialContact={mentor || undefined}
                contacts={mentor ? [mentor] : []}
              />
            </section>
          )}
          
        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
