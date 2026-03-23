import React from 'react';

export const ModernTemplate = React.forwardRef(({ data }, ref) => (
  <div ref={ref} className="p-8 bg-white text-gray-800 w-[210mm] min-h-[297mm] mx-auto shadow-md">
    <header className="border-b-4 border-blue-600 pb-4 mb-6">
      <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">{data?.personalInfo?.name || 'Your Name'}</h1>
      <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 font-medium">
        <span>{data?.personalInfo?.email || 'email@example.com'}</span>
        <span>•</span>
        <span>{data?.personalInfo?.phone || '(123) 456-7890'}</span>
        <span>•</span>
        <span>{data?.personalInfo?.location || 'City, State'}</span>
      </div>
    </header>

    {data?.personalInfo?.summary && (
      <section className="mb-6">
        <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-2">Professional Summary</h2>
        <p className="text-gray-700 leading-relaxed text-sm">{data.personalInfo.summary}</p>
      </section>
    )}

    {data?.experience && data.experience.length > 0 && (
      <section className="mb-6">
        <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-3">Experience</h2>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            <div key={i}>
              <div className="flex justify-between items-baseline">
                <h3 className="text-lg font-semibold text-gray-800">{exp.title}</h3>
                <span className="text-sm font-medium text-gray-500">{exp.startDate} – {exp.endDate}</span>
              </div>
              <div className="text-blue-600 font-medium text-sm mb-1">{exp.company}</div>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Split Layout for Education & Skills */}
    <div className="grid grid-cols-2 gap-8">
      {data?.education && data.education.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-3">Education</h2>
          <div className="space-y-3">
            {data.education.map((edu, i) => (
              <div key={i}>
                <h3 className="text-md font-bold text-gray-800">{edu.degree}</h3>
                <div className="text-sm text-gray-600">{edu.institution} | {edu.year}</div>
                {edu.description && <p className="text-sm text-gray-500 mt-1">{edu.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {data?.skills && data.skills.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, i) => (
              <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded border border-gray-200">
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>

    {data?.certifications && data.certifications.length > 0 && (
      <section className="mt-6">
        <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-3">Certifications</h2>
        <div className="space-y-2">
          {data.certifications.map((cert, i) => (
            <div key={i} className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-bold text-gray-800">{cert.name}</h3>
                <div className="text-xs text-gray-500">{cert.issuer}{cert.credentialId ? ` · ID: ${cert.credentialId}` : ''}</div>
              </div>
              <span className="text-xs text-gray-400 whitespace-nowrap ml-4">{cert.date}</span>
            </div>
          ))}
        </div>
      </section>
    )}

    {data?.projects && data.projects.length > 0 && (
      <section className="mt-6">
        <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wider mb-3">Projects</h2>
        <div className="space-y-4">
          {data.projects.map((proj, i) => (
            <div key={i}>
              <h3 className="text-md font-bold text-gray-800">{proj.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{proj.description}</p>
              {proj.technologies && proj.technologies.length > 0 && (
                <p className="text-xs text-gray-500 mt-1 font-mono">Tools: {proj.technologies.join(', ')}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    )}
  </div>
));

export const ProfessionalTemplate = React.forwardRef(({ data }, ref) => (
  <div ref={ref} className="p-10 font-serif bg-white text-gray-900 w-[210mm] min-h-[297mm] mx-auto border shadow-sm">
    <header className="text-center border-b-2 border-gray-300 pb-6 mb-6">
      <h1 className="text-3xl font-normal uppercase tracking-widest">{data?.personalInfo?.name || 'Your Name'}</h1>
      <p className="mt-2 text-sm text-gray-600">
        {data?.personalInfo?.location} | {data?.personalInfo?.phone} | {data?.personalInfo?.email}
      </p>
    </header>

    {data?.personalInfo?.summary && (
      <section className="mb-6">
        <p className="text-sm leading-7 text-justify text-gray-800">{data.personalInfo.summary}</p>
      </section>
    )}

    {data?.experience && data.experience.length > 0 && (
      <section className="mb-6">
        <h2 className="text-lg uppercase tracking-widest font-bold mb-3 border-b border-gray-200 pb-1">Professional Experience</h2>
        <div className="space-y-5">
          {data.experience.map((exp, i) => (
            <div key={i}>
              <div className="flex justify-between items-baseline font-bold">
                <span className="text-md">{exp.title}</span>
                <span className="text-sm font-normal italic">{exp.startDate} – {exp.endDate}</span>
              </div>
              <div className="text-md italic text-gray-700 mb-2">{exp.company}</div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-justify">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {data?.education && data.education.length > 0 && (
      <section className="mb-6">
        <h2 className="text-lg uppercase tracking-widest font-bold mb-3 border-b border-gray-200 pb-1">Education</h2>
        <div className="space-y-3">
          {data.education.map((edu, i) => (
            <div key={i} className="flex justify-between items-baseline">
              <div>
                <span className="font-bold text-md">{edu.degree}</span>
                <div className="italic text-sm text-gray-700">{edu.institution}</div>
              </div>
              <span className="text-sm">{edu.year}</span>
            </div>
          ))}
        </div>
      </section>
    )}

    {data?.skills && data.skills.length > 0 && (
      <section className="mb-6">
        <h2 className="text-lg uppercase tracking-widest font-bold mb-3 border-b border-gray-200 pb-1">Core Competencies</h2>
        <p className="text-sm leading-relaxed">{data.skills.join(' • ')}</p>
      </section>
    )}

    {data?.certifications && data.certifications.length > 0 && (
      <section className="mb-6">
        <h2 className="text-lg uppercase tracking-widest font-bold mb-3 border-b border-gray-200 pb-1">Certifications</h2>
        <div className="space-y-2">
          {data.certifications.map((cert, i) => (
            <div key={i} className="flex justify-between items-baseline">
              <div>
                <span className="font-bold text-sm">{cert.name}</span>
                <div className="italic text-xs text-gray-600">{cert.issuer}</div>
              </div>
              <span className="text-xs text-gray-500">{cert.date}</span>
            </div>
          ))}
        </div>
      </section>
    )}
  </div>
));

export const CreativeTemplate = React.forwardRef(({ data }, ref) => (
  <div ref={ref} className="bg-white text-gray-800 w-[210mm] min-h-[297mm] mx-auto shadow flex">
    {/* Sidebar */}
    <div className="w-1/3 bg-teal-800 text-teal-50 p-6 flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight leading-tight">{data?.personalInfo?.name || 'Your Name'}</h1>
      </div>
      
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-300 mb-2">Contact</h2>
        <div className="text-sm space-y-1 opacity-90">
          <div>{data?.personalInfo?.email}</div>
          <div>{data?.personalInfo?.phone}</div>
          <div>{data?.personalInfo?.location}</div>
        </div>
      </div>

      {data?.skills && data.skills.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-300 mb-3">Skills</h2>
          <div className="flex flex-col gap-2">
            {data.skills.map((skill, i) => (
              <span key={i} className="text-sm border-b border-teal-700 pb-1">{skill}</span>
            ))}
          </div>
        </div>
      )}
      
      {data?.education && data.education.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-300 mb-3">Education</h2>
          {data.education.map((edu, i) => (
            <div key={i} className="mb-3">
              <div className="font-bold text-sm">{edu.degree}</div>
              <div className="text-xs opacity-80">{edu.institution}</div>
              <div className="text-xs opacity-60 mt-1">{edu.year}</div>
            </div>
          ))}
        </div>
      )}

      {data?.certifications && data.certifications.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-300 mb-3">Certifications</h2>
          {data.certifications.map((cert, i) => (
            <div key={i} className="mb-3">
              <div className="font-bold text-sm">{cert.name}</div>
              <div className="text-xs opacity-80">{cert.issuer}</div>
              <div className="text-xs opacity-60 mt-1">{cert.date}</div>
            </div>
          ))}
        </div>
      )}
    </div>

    {/* Main Content */}
    <div className="w-2/3 p-8 flex flex-col gap-6 bg-gray-50">
      {data?.personalInfo?.summary && (
        <section>
          <h2 className="text-2xl font-black text-teal-900 mb-3">Profile</h2>
          <p className="text-sm leading-relaxed text-gray-700">{data.personalInfo.summary}</p>
        </section>
      )}

      {data?.experience && data.experience.length > 0 && (
        <section>
          <h2 className="text-2xl font-black text-teal-900 mb-4">Experience</h2>
          <div className="space-y-6">
            {data.experience.map((exp, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-teal-200">
                <div className="absolute w-2 h-2 bg-teal-500 rounded-full -left-[5px] top-1.5"></div>
                <h3 className="text-lg font-bold text-gray-900">{exp.title}</h3>
                <div className="text-sm font-semibold text-teal-700 mb-1">{exp.company} <span className="text-gray-400 font-normal ml-2">({exp.startDate} - {exp.endDate})</span></div>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data?.projects && data.projects.length > 0 && (
        <section>
          <h2 className="text-2xl font-black text-teal-900 mb-4">Projects</h2>
          <div className="grid grid-cols-1 gap-4">
            {data.projects.map((proj, i) => (
              <div key={i} className="bg-white p-4 rounded shadow-sm border border-gray-100">
                <h3 className="font-bold text-md text-gray-800">{proj.name}</h3>
                <p className="text-sm text-gray-600 mt-1 mb-2">{proj.description}</p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {proj.technologies.map(t => (
                      <span key={t} className="text-[10px] bg-gray-100 text-gray-600 px-1 py-0.5 rounded">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
));
