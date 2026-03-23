import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { User, Mail, Lock, Loader } from 'lucide-react';

const Register = () => {
    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ name: '', email: '', password: '', role: 'student' });
    const [error, setError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/dashboard" />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (credentials.password.length < 8) {
            setPasswordError('Password must be at least 8 characters.');
            return;
        }
        setPasswordError('');
        setIsLoading(true);
        setError('');
        try {
            await register(credentials.name, credentials.email, credentials.password, credentials.role);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-blue-600 tracking-tight">CareerSync</h1>
                    <p className="text-gray-500 mt-2 font-medium">Create your account</p>
                </div>

                {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><User size={18} /></div>
                            <input 
                                type="text" 
                                required
                                value={credentials.name}
                                onChange={(e) => setCredentials({...credentials, name: e.target.value})}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="John Doe"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Mail size={18} /></div>
                            <input 
                                type="email" 
                                required
                                value={credentials.email}
                                onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="student@example.com"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Lock size={18} /></div>
                            <input 
                                type="password" 
                                required
                                minLength={8}
                                value={credentials.password}
                                onChange={(e) => {
                                    setCredentials({...credentials, password: e.target.value});
                                    if (e.target.value.length > 0 && e.target.value.length < 8) {
                                        setPasswordError('Password must be at least 8 characters.');
                                    } else {
                                        setPasswordError('');
                                    }
                                }}
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                                    passwordError ? 'border-red-400' : 'border-gray-200'
                                }`}
                                placeholder="Min. 8 characters"
                            />
                        </div>
                        {passwordError && <p className="text-red-500 text-xs mt-1 font-medium">{passwordError}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Account Role</label>
                        <select
                            value={credentials.role}
                            onChange={(e) => setCredentials({...credentials, role: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-700"
                        >
                            <option value="student">Student</option>
                            <option value="teacher">Teacher</option>
                        </select>
                    </div>
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors shadow-sm mt-4 flex justify-center items-center gap-2"
                    >
                        {isLoading ? <Loader className="animate-spin" size={20} /> : 'Create Account'}
                    </button>
                </form>
                
                <p className="mt-6 text-center text-sm text-gray-600 font-medium">
                    Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-800 font-bold">Sign in here</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
