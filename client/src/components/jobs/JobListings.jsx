import React, { useState, useEffect, useCallback } from 'react';
import { getJobs } from '../../utils/api';
import JobCard from './JobCard';
import { Search, Loader, X } from 'lucide-react';

const CATEGORIES = ['All', 'Data Scientist', 'Web Developer', 'Mobile Developer', 'DevOps Engineer', 'UX Designer'];

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const catParam = category === 'All' ? '' : category;
      const response = await getJobs(catParam, search);
      if (response?.data) setJobs(response.data);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setIsLoading(false);
    }
  }, [category, search]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleSearchSubmit = (e) => { e.preventDefault(); fetchJobs(); };
  const clearFilters = () => { setSearch(''); setCategory('All'); };

  const hasFilters = search || category !== 'All';

  return (
    <div className="w-full flex flex-col gap-5">

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col gap-4">

        {/* Search row */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl text-sm outline-none transition-all"
              placeholder="Search by role, company, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            )}
          </div>
          <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm">
            Search
          </button>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold rounded-xl text-sm transition-colors">
              Clear
            </button>
          )}
        </form>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
                category === cat
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader className="animate-spin text-blue-600" size={40} />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center flex flex-col items-center">
          <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Search className="text-gray-400" size={22} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">No Jobs Found</h3>
          <p className="text-gray-500 mt-1 text-sm max-w-xs">Try adjusting your search or clearing the filters.</p>
          <button onClick={clearFilters} className="mt-5 px-5 py-2 bg-blue-50 text-blue-700 font-semibold rounded-lg hover:bg-blue-100 text-sm">
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 font-medium px-1">{jobs.length} job{jobs.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default JobListings;
