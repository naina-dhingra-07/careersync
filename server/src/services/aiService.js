const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  
  // Analyze skill gap
  static async analyzeSkillGap(currentSkills, careerGoal) {
    try {
      // Comprehensive skill benchmarks per profession for accurate scoring
      const professionSkillMap = {
        'data scientist': [
          'Python','R','SQL','Machine Learning','Deep Learning','TensorFlow','PyTorch','Scikit-learn',
          'Pandas','NumPy','Matplotlib','Seaborn','Statistics','Probability','Data Wrangling',
          'Feature Engineering','Model Evaluation','NLP','Computer Vision','Big Data','Spark',
          'Hadoop','Tableau','Power BI','A/B Testing','Hypothesis Testing','Data Pipelines','MLOps','Git'
        ],
        'web developer': [
          'HTML','CSS','JavaScript','TypeScript','React','Vue.js','Angular','Node.js','Express',
          'REST APIs','GraphQL','SQL','MongoDB','PostgreSQL','Git','Webpack','Vite','Tailwind CSS',
          'Responsive Design','Authentication','Testing','JWT','Docker','CI/CD','Performance Optimization',
          'Accessibility','SEO','Web Security','Redis','Deployment'
        ],
        'frontend developer': [
          'HTML','CSS','JavaScript','TypeScript','React','Vue.js','Angular','Redux','Context API',
          'Tailwind CSS','Sass/SCSS','Vite','Webpack','Responsive Design','Accessibility','Web Performance',
          'Testing (Jest)','Cypress','REST APIs','GraphQL','Git','Figma','Animations','SEO'
        ],
        'backend developer': [
          'Node.js','Python','Java','Go','REST APIs','GraphQL','SQL','MongoDB','PostgreSQL','Redis',
          'Authentication','JWT','OAuth','Docker','Kubernetes','CI/CD','Microservices','Message Queues',
          'RabbitMQ','Kafka','Git','Testing','Performance Tuning','Security','Cloud (AWS/GCP/Azure)'
        ],
        'mobile developer': [
          'React Native','Flutter','Swift','Kotlin','iOS Development','Android Development',
          'Dart','JavaScript','TypeScript','Redux','State Management','REST APIs','Firebase',
          'Push Notifications','App Store Deployment','UI/UX Principles','Testing','Git',
          'Performance Optimization','SQLite','Offline Storage','Maps API','In-App Purchases'
        ],
        'devops engineer': [
          'Linux','Bash/Shell Scripting','Docker','Kubernetes','Terraform','Ansible','CI/CD',
          'Jenkins','GitHub Actions','AWS','GCP','Azure','Monitoring (Prometheus/Grafana)',
          'Logging (ELK Stack)','Networking','Security','Load Balancing','Service Mesh',
          'Git','Python','Go','Infrastructure as Code','Incident Management','Cost Optimization'
        ],
        'ux designer': [
          'User Research','Wireframing','Prototyping','Figma','Adobe XD','Sketch','Usability Testing',
          'Information Architecture','Interaction Design','Visual Design','Typography','Color Theory',
          'Design Systems','Accessibility','User Journey Mapping','A/B Testing','Personas',
          'Heuristic Evaluation','HTML/CSS Basics','Collaboration Tools','Responsive Design'
        ],
        'machine learning engineer': [
          'Python','TensorFlow','PyTorch','Scikit-learn','MLOps','Kubernetes','Docker','SQL',
          'Feature Engineering','Model Deployment','REST APIs','Cloud ML Services','Big Data',
          'Spark','Git','Data Preprocessing','Model Monitoring','A/B Testing','Statistics','Linux'
        ],
        'cloud engineer': [
          'AWS','Azure','GCP','Terraform','CloudFormation','Docker','Kubernetes','Networking',
          'IAM & Security','Serverless','Lambda','Storage Solutions','Databases','Monitoring',
          'Cost Management','CI/CD','Linux','Python','Bash','Load Balancing','VPC','CDN','DNS'
        ],
        'full stack developer': [
          'HTML','CSS','JavaScript','TypeScript','React','Node.js','Express','SQL','MongoDB',
          'REST APIs','GraphQL','Authentication','Docker','Git','Testing','CI/CD','Redis',
          'Responsive Design','Web Security','Deployment','TypeScript','Webpack','Performance'
        ],
      };

      // Find the best matching profession benchmark (case-insensitive, partial match)
      const goalLower = careerGoal.toLowerCase();
      let benchmarkSkills = [];
      for (const [profession, skills] of Object.entries(professionSkillMap)) {
        if (goalLower.includes(profession) || profession.includes(goalLower)) {
          benchmarkSkills = skills;
          break;
        }
      }

      const benchmarkSection = benchmarkSkills.length > 0
        ? `\nKnown required skills for this role: ${benchmarkSkills.join(', ')}\nUse this list as the benchmark to calculate skillScore. skillScore = (matching skills / total benchmark skills) * 100, rounded to nearest integer. Missing skills are benchmark skills the candidate does NOT have.`
        : '';

      const prompt = `
        Analyze the skill gap for someone wanting to become a ${careerGoal}.
        Current skills: ${currentSkills.join(', ')}
        ${benchmarkSection}
        
        Provide a JSON response with:
        - skillScore (0-100, calculated accurately based on skills matched vs benchmark)
        - missingSkills: array of objects { name, priority } where priority is 'high'/'medium'/'low' based on how critical the skill is for entry-level work in this role
        - recommendedCourses: array of 3-5 objects { name, url, platform } — real courses with real URLs
        - recommendedProjects: array of 2-3 objects { name, description } to build missing skills
        
        Be accurate and specific to the career goal. Return only valid JSON, no markdown.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 800
      });

      let content = response.choices[0].message.content.trim();
      if (content.startsWith('```')) {
        content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
      }
      const analysis = JSON.parse(content);
      return analysis;
    } catch (error) {
      console.error('AI Service Error:', error);
      // Return fallback data
      return {
        skillScore: 50,
        missingSkills: [
          { name: 'JavaScript', priority: 'high' },
          { name: 'React', priority: 'high' },
          { name: 'Node.js', priority: 'medium' }
        ],
        recommendedCourses: [
          { name: 'Complete Web Developer Course', url: 'https://www.udemy.com', platform: 'Udemy' },
          { name: 'React - The Complete Guide', url: 'https://www.udemy.com', platform: 'Udemy' }
        ],
        recommendedProjects: [
          { name: 'Portfolio Website', description: 'Build a personal portfolio using React' },
          { name: 'Task Management App', description: 'Create a full-stack task manager' }
        ]
      };
    }
  }

  // Analyze resume
  static async analyzeResume(resumeText) {
    try {
      const prompt = `
        Analyze this resume for ATS compatibility and provide feedback.
        
        Resume text: ${resumeText.substring(0, 3000)}
        
        Return JSON with:
        - strengthScore (0-100)
        - missingSections: array of missing sections (summary, experience, education, skills)
        - suggestions: array of improvement suggestions
        - keywordsFound: array of keywords found
        - keywordsMissing: array of important keywords missing
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 500
      });

      let content = response.choices[0].message.content.trim();
      if (content.startsWith('```')) {
        content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
      }
      const analysis = JSON.parse(content);
      return analysis;
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        strengthScore: 65,
        missingSections: ['Summary', 'Skills'],
        suggestions: ['Add a professional summary', 'Include more quantifiable achievements'],
        keywordsFound: ['JavaScript', 'React'],
        keywordsMissing: ['Node.js', 'MongoDB']
      };
    }
  }

  // Generate tailored application email
  static async generateApplicationEmail(job, resumeContext) {
    try {
      const prompt = `
        You are an expert career coach writing a highly professional, tailored cover letter/email application for a candidate.
        
        Job Details:
        Title: ${job.title}
        Company: ${job.company}
        Description: ${job.description}
        Requirements: ${(job.requirements || []).join(', ')}

        Candidate Context (Resume Snippet):
        ${resumeContext}

        Write a concise, compelling 3-4 paragraph application email.
        The email should distinctly highlight how the candidate's specific skills and experience match the job requirements.
        Do not use placeholders like [Your Name] if it is provided in the candidate context.
        Use a professional and enthusiastic tone. Do not output markdown code blocks, just the raw text of the email.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview", // Use standard model, adjust if necessary
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI Application Email generation error:', error);
      return "Dear Hiring Manager,\n\nI am writing to express my strong interest in the open position at your company. My background and skills align well with your requirements, and I would welcome the opportunity to discuss how I can contribute to your team.\n\nBest regards,\nApplicant";
    }
  }
}

module.exports = AIService;