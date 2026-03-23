import React, { useState, useEffect } from 'react';
import { analyzeSkills, getMySkills, markSkillComplete } from '../../utils/api';
import SkillScoreGauge from './SkillScoreGauge';

const CAREER_GOALS = [
  'Data Scientist',
  'Web Developer',
  'Mobile Developer',
  'DevOps Engineer',
  'UX Designer'
];

const SkillGapAnalyzer = () => {
  const [careerGoal, setCareerGoal] = useState(CAREER_GOALS[0]);
  const [customGoal, setCustomGoal] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Fetch previous analysis on mount
  useEffect(() => {
    loadPreviousAnalysis();
  }, []);

  const loadPreviousAnalysis = async () => {
    try {
      const response = await getMySkills();
      if (response && response.data && response.data.length > 0) {
        setResults(response.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch previous analysis', err);
    }
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleAnalyze = async () => {
    const finalGoal = careerGoal === 'Other' ? customGoal : careerGoal;
    
    if (!finalGoal) {
      setError('Please provide a career goal.');
      return;
    }
    
    if (skills.length === 0) {
      setError('Please add at least one current skill.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const resp = await analyzeSkills(finalGoal, skills);
      if (resp && resp.data) {
        setResults(resp.data);
      }
    } catch (err) {
      const errMessage = err.response?.data?.message || 'Analysis failed. Please try again.';
      setError(errMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMarkComplete = async (skillName) => {
    if (!results || !results._id) return;
    
    try {
      const resp = await markSkillComplete(results._id, skillName);
      if (resp && resp.data) {
        setResults(resp.data);
      }
    } catch (err) {
      setError('Failed to mark skill as complete');
    }
  };

  const renderMissingSkills = () => {
    const missing = results?.skillGapAnalysis?.missingSkills || [];
    if (missing.length === 0) return <p className="text-gray-500">No missing skills detected! Keep it up.</p>;

    return (
      <ul className="space-y-3">
        {missing.map((ms, idx) => (
          <li key={idx} className="flex flex-wrap items-center justify-between p-3 border rounded-lg bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <span className="font-semibold">{ms.name}</span>
              <span className={`text-xs px-2 py-1 rounded-full text-white font-medium ${
                ms.priority === 'high' ? 'bg-red-500' :
                ms.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
              }`}>
                {ms.priority || 'low'} priority
              </span>
            </div>
            <button
              onClick={() => handleMarkComplete(ms.name)}
              className="mt-2 sm:mt-0 px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition"
            >
              Mark Complete
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 bg-gray-50 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Skill Gap Analyzer</h2>

      {/* Input Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Tell us where you are...</h3>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Target Career Goal</label>
          <select 
            value={careerGoal} 
            onChange={(e) => setCareerGoal(e.target.value)}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {CAREER_GOALS.map(goal => (
              <option key={goal} value={goal}>{goal}</option>
            ))}
            <option value="Other">Other</option>
          </select>
          {careerGoal === 'Other' && (
            <input 
              type="text" 
              placeholder="E.g., Blockchain Engineer" 
              className="mt-2 w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
            />
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Your Current Skills</label>
          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="E.g., React, Python, MongoDB"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
            />
            <button type="submit" className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300 transition shrink-0">
              Add Skill
            </button>
          </form>
          
          <div className="flex flex-wrap gap-2 mt-3">
            {skills.map(skill => (
              <span key={skill} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-2 border border-blue-200">
                {skill}
                <button type="button" onClick={() => removeSkill(skill)} className="text-blue-400 hover:text-blue-800 font-bold">&times;</button>
              </span>
            ))}
            {skills.length === 0 && <span className="text-gray-400 text-sm">No skills added yet</span>}
          </div>
        </div>

        <button 
          onClick={handleAnalyze} 
          disabled={isAnalyzing}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-lg transition-colors shadow-sm"
        >
          {isAnalyzing ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Analyzing with AI...
            </span>
          ) : 'Analyze Skill Gap'}
        </button>
      </div>

      {/* Results Section */}
      {results && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Score Card */}
            <div className="col-span-1 bg-white p-6 border rounded-lg shadow-sm flex flex-col items-center justify-center">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Overall Score</h3>
              <SkillScoreGauge score={results.skillScore || 0} />
              
              {results.completedSkills && results.completedSkills.length > 0 && (
                <div className="w-full mt-4">
                  {(() => {
                    const totalSkills = (results.skillGapAnalysis?.missingSkills?.length || 0) + results.completedSkills.length;
                    const progressPct = totalSkills > 0 ? Math.round((results.completedSkills.length / totalSkills) * 100) : 0;
                    return (
                      <>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress Tracker</span>
                          <span>{results.completedSkills.length} / {totalSkills} skills done ({progressPct}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                          ></div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Missing Skills */}
            <div className="col-span-1 md:col-span-2 bg-gray-100 p-6 rounded-lg border shadow-inner">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">You Need To Learn...</h3>
              {renderMissingSkills()}
              
              {/* Show completed skills under missing skills if array has items */}
              {results.completedSkills && results.completedSkills.length > 0 && (
                <div className="mt-6 border-t pt-4 border-gray-200">
                  <h4 className="text-sm font-bold uppercase mb-3 text-green-600">✓ Completed</h4>
                  <div className="flex flex-wrap gap-2">
                    {results.completedSkills.map(skill => (
                      <span key={skill} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recommendations Group */}
          {results.skillGapAnalysis && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Courses */}
              <div className="bg-white p-6 border rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Recommended Courses</h3>
                <div className="space-y-4">
                  {(results.skillGapAnalysis.recommendedCourses || []).map((course, idx) => (
                    <a key={idx} href={course.url || '#'} target="_blank" rel="noopener noreferrer" 
                       className="block p-4 border rounded hover:border-blue-400 hover:shadow-md transition bg-blue-50/30">
                      <div className="font-semibold text-blue-800">{course.name}</div>
                      <div className="text-sm text-gray-500 mt-1">{course.platform}</div>
                    </a>
                  ))}
                  {(!results.skillGapAnalysis.recommendedCourses || results.skillGapAnalysis.recommendedCourses.length === 0) && (
                    <p className="text-gray-400 text-sm">No courses recommended.</p>
                  )}
                </div>
              </div>

              {/* Projects */}
              <div className="bg-white p-6 border rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Recommended Projects</h3>
                <div className="space-y-4">
                  {(results.skillGapAnalysis.recommendedProjects || []).map((project, idx) => (
                    <div key={idx} className="p-4 border border-purple-100 rounded bg-purple-50/20">
                      <div className="font-semibold text-purple-900">{project.name}</div>
                      <div className="text-sm text-gray-600 mt-2 leading-relaxed">{project.description}</div>
                      {project.skillsToLearn && project.skillsToLearn.length > 0 && (
                        <div className="flex gap-2 flex-wrap mt-3">
                          {project.skillsToLearn.map(st => (
                            <span key={st} className="text-[10px] font-bold uppercase px-2 py-1 bg-purple-100 text-purple-600 rounded">
                              {st}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {(!results.skillGapAnalysis.recommendedProjects || results.skillGapAnalysis.recommendedProjects.length === 0) && (
                    <p className="text-gray-400 text-sm">No projects recommended.</p>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillGapAnalyzer;
