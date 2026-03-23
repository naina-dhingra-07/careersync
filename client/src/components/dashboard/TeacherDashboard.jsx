import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getMyStudents, getStudentSkills,
  getUnassignedStudents, claimUnassignedStudents, assignStudent,
  getAllUsers, deleteUser, resetUserPassword,
} from "../../utils/api";
import ChatInterface from "../chat/ChatInterface";
import {
  Users, MessageCircle, BookOpen, Loader,
  BarChart2, LogOut, X, UserPlus, RefreshCw, Trash2, ShieldAlert,
} from "lucide-react";

// ── Student detail modal ──────────────────────────────────────────────────────
const StudentDetailModal = ({ student, onClose, onMessage }) => {
  const [skills, setSkills] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentSkills(student._id)
      .then((res) => setSkills(res.data?.[0] || null))
      .catch(() => setSkills(null))
      .finally(() => setLoading(false));
  }, [student._id]);

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-gray-900">{student.name}</h2>
              <p className="text-xs text-gray-400">{student.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onMessage(student)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors">
              <MessageCircle size={15} /> Message
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex justify-center py-12"><Loader className="animate-spin text-blue-500" size={28} /></div>
          ) : !skills ? (
            <div className="text-center py-12 text-gray-400">
              <BookOpen size={36} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm">This student has not run a skill analysis yet.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-black text-blue-600">{skills.skillScore}%</p>
                  <p className="text-xs text-gray-500 mt-1 font-medium">Skill Gap Score</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-black text-green-600">{skills.completedSkills?.length || 0}</p>
                  <p className="text-xs text-gray-500 mt-1 font-medium">Skills Completed</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Career Goal</p>
                <p className="text-sm font-semibold text-gray-800 bg-gray-50 px-3 py-2 rounded-lg">{skills.careerGoal}</p>
              </div>
              {skills.currentSkills?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Current Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {skills.currentSkills.map((s) => (
                      <span key={s} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-200">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {skills.skillGapAnalysis?.missingSkills?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Skills to Learn</p>
                  <div className="space-y-1.5">
                    {skills.skillGapAnalysis.missingSkills.slice(0, 6).map((s) => (
                      <div key={s.name} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                        <span className="text-sm text-gray-700">{s.name}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.priority === "high" ? "bg-red-100 text-red-600" : s.priority === "medium" ? "bg-yellow-100 text-yellow-600" : "bg-green-100 text-green-600"}`}>{s.priority}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {skills.completedSkills?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Completed Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {skills.completedSkills.map((s) => (
                      <span key={s} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full border border-green-200">✓ {s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Student Card ──────────────────────────────────────────────────────────────
const StudentCard = ({ student, onView, onMessage, action }) => {
  const joined = new Date(student.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:border-blue-100 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{student.name}</h3>
            <p className="text-xs text-gray-400 truncate max-w-[140px]">{student.email}</p>
          </div>
        </div>
        <span className="text-xs text-gray-400">{joined}</span>
      </div>
      <div className="flex gap-2 mt-4">
        {action ? (
          action
        ) : (
          <>
            <button onClick={onView} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-semibold transition-all">
              <BarChart2 size={13} /> View Progress
            </button>
            <button onClick={onMessage} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-all">
              <MessageCircle size={13} /> Message
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ── Main Teacher Dashboard ────────────────────────────────────────────────────
const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [unassigned, setUnassigned] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingUnassigned, setLoadingUnassigned] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [assigningId, setAssigningId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [chatContact, setChatContact] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [resettingId, setResettingId] = useState(null);

  const loadMyStudents = useCallback(() => {
    setLoadingStudents(true);
    return getMyStudents()
      .then((res) => setStudents(res.data || []))
      .catch(() => setStudents([]))
      .finally(() => setLoadingStudents(false));
  }, []);

  const loadUnassigned = useCallback(() => {
    setLoadingUnassigned(true);
    return getUnassignedStudents()
      .then((res) => setUnassigned(res.data || []))
      .catch(() => setUnassigned([]))
      .finally(() => setLoadingUnassigned(false));
  }, []);

  const loadAllUsers = useCallback(() => {
    setLoadingUsers(true);
    return getAllUsers()
      .then((res) => setAllUsers(res.data || []))
      .catch(() => setAllUsers([]))
      .finally(() => setLoadingUsers(false));
  }, []);

  useEffect(() => {
    loadMyStudents();
    loadUnassigned();
  }, [loadMyStudents, loadUnassigned]);

  // Load all users when manage tab is opened
  useEffect(() => {
    if (activeTab === "manage") loadAllUsers();
  }, [activeTab, loadAllUsers]);

  const handleClaimAll = async () => {
    setClaiming(true);
    try {
      await claimUnassignedStudents();
      await Promise.all([loadMyStudents(), loadUnassigned()]);
    } finally {
      setClaiming(false);
    }
  };

  const handleAssignOne = async (studentId) => {
    setAssigningId(studentId);
    try {
      await assignStudent(studentId);
      await Promise.all([loadMyStudents(), loadUnassigned()]);
    } finally {
      setAssigningId(null);
    }
  };

  const handleMessageStudent = (student) => {
    setSelectedStudent(null);
    setChatContact(student);
    setActiveTab("chat");
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Delete "${userName}"? This cannot be undone.`)) return;
    setDeletingId(userId);
    try {
      await deleteUser(userId);
      setAllUsers((prev) => prev.filter((u) => u._id !== userId));
      loadMyStudents();
      loadUnassigned();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetPassword = async (userId, userEmail, userName) => {
    const newPassword = window.prompt(`Set new password for "${userName}" (min 8 chars):`);
    if (!newPassword) return;
    if (newPassword.length < 8) { alert("Password must be at least 8 characters."); return; }
    setResettingId(userId);
    try {
      await resetUserPassword(userEmail, newPassword);
      alert(`Password reset for ${userName}. They can now log in with the new password.`);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reset password");
    } finally {
      setResettingId(null);
    }
  };

  const tabs = [
    { id: "students", label: "My Students", icon: Users },
    { id: "unassigned", label: `Available (${unassigned.length})`, icon: UserPlus },
    { id: "chat", label: "Messages", icon: MessageCircle },
    { id: "manage", label: "Manage Users", icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="mb-6 p-5 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Welcome, {user?.name}! 👋</h1>
            <p className="text-gray-500 mt-1 text-sm">Mentor your students and track their progress.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg">
              <Users size={14} className="text-blue-500" />
              <span className="text-sm font-bold text-blue-700">{students.length} Students</span>
            </div>
            <div className="flex bg-gray-100 p-1 rounded-lg">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === id ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700"}`}>
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
            <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-semibold text-sm transition-all">
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </header>

        {/* My Students Tab */}
        {activeTab === "students" && (
          <div className="space-y-4">
            {loadingStudents ? (
              <div className="flex justify-center py-20"><Loader className="animate-spin text-blue-500" size={32} /></div>
            ) : students.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
                <Users size={40} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-bold text-gray-700">No students assigned yet</h3>
                <p className="text-gray-400 text-sm mt-1">Switch to the Available tab to claim students.</p>
                <button onClick={() => setActiveTab("unassigned")} className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                  View Available Students
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 font-medium px-1">{students.length} student{students.length !== 1 ? "s" : ""} assigned to you</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {students.map((s) => (
                    <StudentCard key={s._id} student={s} onView={() => setSelectedStudent(s)} onMessage={() => handleMessageStudent(s)} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Unassigned / Available Tab */}
        {activeTab === "unassigned" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 font-medium px-1">
                {unassigned.length} student{unassigned.length !== 1 ? "s" : ""} without a mentor
              </p>
              {unassigned.length > 0 && (
                <button onClick={handleClaimAll} disabled={claiming}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-60">
                  {claiming ? <Loader size={14} className="animate-spin" /> : <UserPlus size={14} />}
                  Claim All ({unassigned.length})
                </button>
              )}
            </div>

            {loadingUnassigned ? (
              <div className="flex justify-center py-20"><Loader className="animate-spin text-blue-500" size={32} /></div>
            ) : unassigned.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
                <UserPlus size={40} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-bold text-gray-700">No unassigned students</h3>
                <p className="text-gray-400 text-sm mt-1">All students already have a mentor assigned.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unassigned.map((s) => (
                  <StudentCard
                    key={s._id}
                    student={s}
                    action={
                      <button
                        onClick={() => handleAssignOne(s._id)}
                        disabled={assigningId === s._id}
                        className="w-full flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold transition-all disabled:opacity-60"
                      >
                        {assigningId === s._id ? <Loader size={13} className="animate-spin" /> : <UserPlus size={13} />}
                        Assign to Me
                      </button>
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && <ChatInterface initialContact={chatContact} contacts={students} />}

        {/* Manage Users Tab */}
        {activeTab === "manage" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 font-medium px-1">All registered users — delete stale or test accounts here</p>
              <button onClick={loadAllUsers} disabled={loadingUsers} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-semibold transition-colors">
                <RefreshCw size={13} className={loadingUsers ? "animate-spin" : ""} /> Refresh
              </button>
            </div>
            {loadingUsers ? (
              <div className="flex justify-center py-20"><Loader className="animate-spin text-blue-500" size={32} /></div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Email</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Role</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Joined</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {allUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-gray-800">{u.name}</td>
                        <td className="px-4 py-3 text-gray-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${u.role === "teacher" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleResetPassword(u._id, u.email, u.name)}
                              disabled={resettingId === u._id}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                            >
                              {resettingId === u._id ? <Loader size={12} className="animate-spin" /> : "🔑"}
                              Reset PW
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              disabled={deletingId === u._id}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                            >
                              {deletingId === u._id ? <Loader size={12} className="animate-spin" /> : <Trash2 size={12} />}
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {selectedStudent && (
        <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} onMessage={handleMessageStudent} />
      )}
    </div>
  );
};

export default TeacherDashboard;
