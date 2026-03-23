import React, { useState, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { ModernTemplate, ProfessionalTemplate, CreativeTemplate } from "./ResumeTemplates";
import { Printer, Download, Plus, Trash2, Award } from "lucide-react";

const ic = "w-full border border-gray-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors";
const sc = "bg-white rounded-xl shadow-sm border border-gray-100 p-6";

const ResumeBuilder = () => {
  const [template, setTemplate] = useState("modern");
  const [resumeData, setResumeData] = useState({
    personalInfo: { name: "", email: "", phone: "", location: "", summary: "" },
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
  });
  const [newSkill, setNewSkill] = useState("");
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `${resumeData.personalInfo.name || "My"}_Resume`,
  });

  const handlePI = (e) =>
    setResumeData({ ...resumeData, personalInfo: { ...resumeData.personalInfo, [e.target.name]: e.target.value } });

  const addItem = (section, empty) =>
    setResumeData({ ...resumeData, [section]: [...resumeData[section], empty] });

  const updateItem = (section, idx, e) => {
    const items = [...resumeData[section]];
    items[idx][e.target.name] = e.target.value;
    setResumeData({ ...resumeData, [section]: items });
  };

  const removeItem = (section, idx) => {
    const items = [...resumeData[section]];
    items.splice(idx, 1);
    setResumeData({ ...resumeData, [section]: items });
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (newSkill.trim() && !resumeData.skills.includes(newSkill.trim())) {
      setResumeData({ ...resumeData, skills: [...resumeData.skills, newSkill.trim()] });
      setNewSkill("");
    }
  };

  const removeSkill = (s) =>
    setResumeData({ ...resumeData, skills: resumeData.skills.filter((x) => x !== s) });

  const renderTemplate = () => {
    const props = { ref: componentRef, data: resumeData };
    if (template === "professional") return <ProfessionalTemplate {...props} />;
    if (template === "creative") return <CreativeTemplate {...props} />;
    return <ModernTemplate {...props} />;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full">
      {/* LEFT */}
      <div className="w-full lg:w-[45%] flex flex-col gap-4 overflow-y-auto" style={{ maxHeight: "calc(100vh - 140px)" }}>

        <div className={sc}>
          <h2 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Template Selection</h2>
          <div className="flex gap-3">
            {["modern", "professional", "creative"].map((t) => (
              <button key={t} onClick={() => setTemplate(t)}
                className={`flex-1 py-2.5 text-xs font-bold uppercase rounded-lg border transition-all ${template === t ? "bg-blue-600 text-white border-blue-600 shadow-md" : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className={sc}>
          <h2 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Personal Details</h2>
          <div className="grid grid-cols-2 gap-3">
            <input name="name" placeholder="Full Name" onChange={handlePI} value={resumeData.personalInfo.name} className={ic} />
            <input name="email" placeholder="Email" onChange={handlePI} value={resumeData.personalInfo.email} className={ic} />
            <input name="phone" placeholder="Phone Number" onChange={handlePI} value={resumeData.personalInfo.phone} className={ic} />
            <input name="location" placeholder="City, State" onChange={handlePI} value={resumeData.personalInfo.location} className={ic} />
            <textarea name="summary" placeholder="Professional Summary" onChange={handlePI} value={resumeData.personalInfo.summary} className={`${ic} col-span-2 h-20 resize-none`} />
          </div>
        </div>

        <div className={sc}>
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <h2 className="text-base font-bold text-gray-800">Experience</h2>
            <button onClick={() => addItem("experience", { title: "", company: "", startDate: "", endDate: "", description: "" })} className="text-blue-600 flex items-center gap-1 text-sm font-semibold hover:text-blue-800"><Plus size={15} /> Add</button>
          </div>
          {resumeData.experience.map((exp, i) => (
            <div key={i} className="mb-4 pb-4 border-b border-gray-100 last:border-0 relative">
              <button onClick={() => removeItem("experience", i)} className="absolute top-0 right-0 text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
              <div className="grid grid-cols-2 gap-2 pr-6">
                <input name="title" placeholder="Job Title" value={exp.title} onChange={(e) => updateItem("experience", i, e)} className={ic} />
                <input name="company" placeholder="Company" value={exp.company} onChange={(e) => updateItem("experience", i, e)} className={ic} />
                <input name="startDate" placeholder="Start Date" value={exp.startDate} onChange={(e) => updateItem("experience", i, e)} className={ic} />
                <input name="endDate" placeholder="End Date" value={exp.endDate} onChange={(e) => updateItem("experience", i, e)} className={ic} />
                <textarea name="description" placeholder="Responsibilities" value={exp.description} onChange={(e) => updateItem("experience", i, e)} className={`${ic} col-span-2 h-16 resize-none`} />
              </div>
            </div>
          ))}
        </div>

        <div className={sc}>
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <h2 className="text-base font-bold text-gray-800">Education</h2>
            <button onClick={() => addItem("education", { degree: "", institution: "", year: "" })} className="text-blue-600 flex items-center gap-1 text-sm font-semibold hover:text-blue-800"><Plus size={15} /> Add</button>
          </div>
          {resumeData.education.map((edu, i) => (
            <div key={i} className="mb-4 pb-4 border-b border-gray-100 last:border-0 relative">
              <button onClick={() => removeItem("education", i)} className="absolute top-0 right-0 text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
              <div className="grid grid-cols-2 gap-2 pr-6">
                <input name="degree" placeholder="Degree / Certificate" value={edu.degree} onChange={(e) => updateItem("education", i, e)} className={`${ic} col-span-2`} />
                <input name="institution" placeholder="Institution" value={edu.institution} onChange={(e) => updateItem("education", i, e)} className={ic} />
                <input name="year" placeholder="Year" value={edu.year} onChange={(e) => updateItem("education", i, e)} className={ic} />
              </div>
            </div>
          ))}
        </div>

        <div className={sc}>
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><Award size={16} className="text-yellow-500" /> Certifications</h2>
            <button onClick={() => addItem("certifications", { name: "", issuer: "", date: "", credentialId: "" })} className="text-blue-600 flex items-center gap-1 text-sm font-semibold hover:text-blue-800"><Plus size={15} /> Add</button>
          </div>
          {resumeData.certifications.length === 0 && <p className="text-sm text-gray-400 text-center py-2">No certifications added yet.</p>}
          {resumeData.certifications.map((cert, i) => (
            <div key={i} className="mb-4 pb-4 border-b border-gray-100 last:border-0 relative">
              <button onClick={() => removeItem("certifications", i)} className="absolute top-0 right-0 text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
              <div className="grid grid-cols-2 gap-2 pr-6">
                <input name="name" placeholder="Certification Name" value={cert.name} onChange={(e) => updateItem("certifications", i, e)} className={`${ic} col-span-2`} />
                <input name="issuer" placeholder="Issuing Organization" value={cert.issuer} onChange={(e) => updateItem("certifications", i, e)} className={ic} />
                <input name="date" placeholder="Issue Date (e.g. Jan 2024)" value={cert.date} onChange={(e) => updateItem("certifications", i, e)} className={ic} />
                <input name="credentialId" placeholder="Credential ID (optional)" value={cert.credentialId} onChange={(e) => updateItem("certifications", i, e)} className={`${ic} col-span-2`} />
              </div>
            </div>
          ))}
        </div>

        <div className={sc}>
          <h2 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Skills</h2>
          <form onSubmit={addSkill} className="flex gap-2 mb-3">
            <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="E.g., React, Node.js" className={`${ic} flex-1`} />
            <button type="submit" className="bg-blue-100 text-blue-700 px-4 font-bold rounded-lg text-sm hover:bg-blue-200 transition-colors">Add</button>
          </form>
          <div className="flex flex-wrap gap-2">
            {resumeData.skills.map((skill) => (
              <span key={skill} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1.5 border border-blue-200">
                {skill}
                <button type="button" onClick={() => removeSkill(skill)} className="text-blue-400 hover:text-blue-800 font-bold leading-none">&times;</button>
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT */}
      <div className="w-full lg:w-[55%] flex flex-col gap-3">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
          <div className="font-bold text-gray-700 flex items-center gap-2 text-sm">
            <Printer size={18} className="text-blue-500" /> Live Preview
          </div>
          <button onClick={handlePrint} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow transition-all">
            <Download size={16} /> Download PDF
          </button>
        </div>
        <div className="bg-gray-100 border border-gray-200 rounded-xl overflow-hidden" style={{ minHeight: "600px" }}>
          <div className="overflow-auto w-full h-full p-4 flex justify-center">
            <div style={{ transform: "scale(0.6)", transformOrigin: "top center", width: "210mm", flexShrink: 0, marginBottom: "-40%" }}>
              {renderTemplate()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
