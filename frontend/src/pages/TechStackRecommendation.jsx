import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Layers, ChevronRight, CheckCircle } from 'lucide-react';

const TECH_STACKS = {
  'Java Developer': {
    Languages: ['Java (Core + Advanced)', 'SQL'],
    Frameworks: ['Spring Boot', 'Spring MVC', 'Spring Security', 'Hibernate / JPA'],
    Databases: ['MySQL', 'PostgreSQL', 'MongoDB (optional)', 'Redis'],
    Cloud: ['AWS (EC2, S3, RDS)', 'Google Cloud (optional)'],
    DevOps: ['Docker', 'Git', 'GitHub Actions', 'Maven / Gradle'],
    Testing: ['JUnit 5', 'Mockito', 'REST Assured'],
    Tools: ['IntelliJ IDEA', 'Postman', 'SonarQube', 'Jenkins'],
  },
  'Full Stack Developer': {
    Languages: ['JavaScript / TypeScript', 'HTML5', 'CSS3', 'Java or Python (backend)'],
    Frameworks: ['React.js', 'Node.js + Express', 'Next.js (optional)', 'TailwindCSS'],
    Databases: ['MongoDB', 'PostgreSQL', 'Redis', 'Firebase'],
    Cloud: ['AWS S3 + EC2', 'Vercel / Netlify', 'Heroku'],
    DevOps: ['Docker', 'Git', 'GitHub Actions', 'Nginx'],
    Testing: ['Jest', 'React Testing Library', 'Cypress'],
    Tools: ['VS Code', 'Postman', 'Figma', 'ESLint + Prettier'],
  },
  'Backend Developer': {
    Languages: ['Python / Node.js / Java / Go'],
    Frameworks: ['FastAPI / Django', 'Express.js / NestJS', 'Spring Boot'],
    Databases: ['PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch'],
    Cloud: ['AWS (Lambda, SQS, DynamoDB)', 'GCP'],
    DevOps: ['Docker', 'Kubernetes', 'CI/CD Pipelines', 'Terraform'],
    Testing: ['Pytest / Jest / JUnit', 'k6 (load testing)'],
    Tools: ['Postman', 'DataDog', 'Grafana', 'Git'],
  },
  'Frontend Developer': {
    Languages: ['JavaScript / TypeScript', 'HTML5', 'CSS3 / SCSS'],
    Frameworks: ['React.js', 'Vue.js (optional)', 'Next.js', 'TailwindCSS / Styled Components'],
    Databases: ['Firebase Firestore (client-side)', 'GraphQL APIs'],
    Cloud: ['Vercel', 'Netlify', 'AWS CloudFront'],
    DevOps: ['Git', 'GitHub Actions', 'Vite / Webpack', 'npm / yarn'],
    Testing: ['Jest', 'Vitest', 'Cypress', 'Playwright'],
    Tools: ['VS Code', 'Figma', 'Chrome DevTools', 'Storybook'],
  },
  'MERN Stack Developer': {
    Languages: ['JavaScript', 'TypeScript (optional)', 'HTML5', 'CSS3'],
    Frameworks: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Next.js'],
    Databases: ['MongoDB + Mongoose', 'Redis (caching)', 'Firebase'],
    Cloud: ['AWS S3', 'Vercel / Railway', 'Render'],
    DevOps: ['Docker', 'Git', 'PM2', 'Nginx'],
    Testing: ['Jest', 'React Testing Library', 'Supertest'],
    Tools: ['VS Code', 'Postman', 'MongoDB Compass', 'Figma'],
  },
  'Python Developer': {
    Languages: ['Python 3.x', 'SQL', 'Bash scripting'],
    Frameworks: ['Django', 'FastAPI', 'Flask', 'Celery'],
    Databases: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'],
    Cloud: ['AWS (Lambda, S3, EC2)', 'GCP Cloud Run'],
    DevOps: ['Docker', 'GitHub Actions', 'Poetry / pip', 'uv'],
    Testing: ['Pytest', 'unittest', 'coverage.py'],
    Tools: ['PyCharm / VS Code', 'Jupyter Notebook', 'Postman', 'DBeaver'],
  },
  'Data Analyst': {
    Languages: ['Python', 'R (optional)', 'SQL'],
    Frameworks: ['Pandas', 'NumPy', 'Matplotlib / Seaborn', 'Plotly / Dash'],
    Databases: ['PostgreSQL', 'BigQuery', 'Snowflake', 'MySQL'],
    Cloud: ['Google BigQuery', 'AWS Athena', 'Azure Synapse'],
    DevOps: ['Git', 'Docker (basic)', 'dbt'],
    Testing: ['Great Expectations (data quality)'],
    Tools: ['Tableau / Power BI', 'Jupyter Notebook', 'Excel', 'Looker'],
  },
  'AI Engineer': {
    Languages: ['Python', 'JavaScript (for APIs)'],
    Frameworks: ['LangChain', 'LlamaIndex', 'FastAPI', 'Hugging Face Transformers', 'PyTorch'],
    Databases: ['Pinecone / Chroma (Vector DBs)', 'PostgreSQL', 'Redis'],
    Cloud: ['AWS Bedrock', 'GCP Vertex AI', 'Azure OpenAI'],
    DevOps: ['Docker', 'Kubernetes', 'MLflow', 'Git'],
    Testing: ['RAGAS (RAG evaluation)', 'Pytest'],
    Tools: ['VS Code', 'Jupyter', 'Weights & Biases', 'LangSmith'],
  },
  'Machine Learning Engineer': {
    Languages: ['Python', 'SQL', 'Scala (optional for Spark)'],
    Frameworks: ['PyTorch', 'TensorFlow / Keras', 'scikit-learn', 'XGBoost / LightGBM'],
    Databases: ['PostgreSQL', 'BigQuery', 'S3 Data Lake'],
    Cloud: ['AWS SageMaker', 'GCP Vertex AI', 'Azure ML'],
    DevOps: ['Docker', 'Kubernetes', 'MLflow', 'DVC', 'Airflow'],
    Testing: ['Pytest', 'Great Expectations'],
    Tools: ['Jupyter', 'Weights & Biases', 'DVC', 'Grafana'],
  },
  'DevOps Engineer': {
    Languages: ['Bash / Shell scripting', 'Python', 'Go (optional)', 'YAML'],
    Frameworks: ['Terraform', 'Ansible', 'Helm (Kubernetes)'],
    Databases: ['PostgreSQL (managed)', 'Redis', 'Elasticsearch'],
    Cloud: ['AWS (EC2, EKS, RDS, S3, IAM, CloudWatch)', 'GCP / Azure'],
    DevOps: ['Kubernetes', 'Docker', 'Jenkins / GitHub Actions', 'ArgoCD', 'Prometheus + Grafana'],
    Testing: ['Terratest', 'Ansible Molecule'],
    Tools: ['VS Code', 'Lens (K8s)', 'Datadog', 'PagerDuty'],
  },
  'Cloud Engineer': {
    Languages: ['Python', 'Bash', 'YAML / JSON', 'Go (optional)'],
    Frameworks: ['Terraform', 'Pulumi', 'AWS CDK', 'CloudFormation'],
    Databases: ['DynamoDB', 'RDS Aurora', 'S3', 'Redshift'],
    Cloud: ['AWS (primary)', 'GCP / Azure (multi-cloud)', 'Serverless (Lambda, Cloud Functions)'],
    DevOps: ['Docker', 'Kubernetes (EKS/GKE)', 'CI/CD Pipelines', 'Vault (secrets)'],
    Testing: ['Localstack (AWS mocking)', 'Checkov (IaC scanning)'],
    Tools: ['AWS Console + CLI', 'Terraform Cloud', 'CloudTrail', 'Datadog'],
  },
  'Salesforce Developer': {
    Languages: ['Apex', 'SOQL / SOSL', 'JavaScript (LWC)', 'HTML / CSS'],
    Frameworks: ['Lightning Web Components (LWC)', 'Aura', 'Visualforce'],
    Databases: ['Salesforce Objects', 'External Objects', 'Heroku Postgres'],
    Cloud: ['Salesforce Platform (Sales, Service, Marketing Cloud)', 'Heroku'],
    DevOps: ['Salesforce DX (SFDX)', 'Git', 'GitHub Actions', 'Copado / Gearset'],
    Testing: ['Apex Test Classes', 'Jest (LWC)'],
    Tools: ['Salesforce CLI', 'VS Code + Salesforce Extension', 'Workbench', 'Data Loader'],
  },
  'Cybersecurity Engineer': {
    Languages: ['Python', 'Bash', 'PowerShell', 'C/C++ (low-level)'],
    Frameworks: ['OWASP Top 10', 'NIST CSF', 'Zero Trust Architecture'],
    Databases: ['SIEM (Splunk / ELK Stack)', 'PostgreSQL'],
    Cloud: ['AWS Security Hub', 'Azure Sentinel', 'GCP Security Command Center'],
    DevOps: ['Docker (security scanning)', 'Trivy', 'OWASP ZAP', 'Snyk', 'Git'],
    Testing: ['Burp Suite', 'Metasploit', 'Nmap', 'Wireshark'],
    Tools: ['Kali Linux', 'OWASP ZAP', 'Wireshark', 'Nessus', 'CrowdStrike'],
  },
};

const ROLES = Object.keys(TECH_STACKS);

const CATEGORY_COLORS = {
  Languages: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', badge: 'bg-blue-500/15 text-blue-300 border-blue-500/20' },
  Frameworks: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', text: 'text-indigo-400', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/20' },
  Databases: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20' },
  Cloud: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/20' },
  DevOps: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/20' },
  Testing: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', badge: 'bg-purple-500/15 text-purple-300 border-purple-500/20' },
  Tools: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', text: 'text-pink-400', badge: 'bg-pink-500/15 text-pink-300 border-pink-500/20' },
};

const TechStackRecommendation = () => {
  const [selectedRole, setSelectedRole] = useState('Full Stack Developer');

  const stack = TECH_STACKS[selectedRole] || {};

  return (
    <div className="min-h-screen flex flex-col bg-darkBg text-slate-200">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto overflow-x-hidden max-w-7xl">
          {/* Header */}
          <div className="border-b border-darkBorder pb-5 mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Tech Stack Guide</h1>
            <p className="text-slate-400 text-sm mt-1">
              Select your target role to see the recommended technologies, tools, and frameworks to master.
            </p>
          </div>

          {/* Role Selector */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Target Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full sm:w-auto px-4 py-3 bg-slate-900 border border-darkBorder rounded-xl text-slate-100 focus:outline-none focus:border-primary-light transition-all text-sm min-w-[280px]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Stack Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(stack).map(([category, technologies]) => {
              const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.Tools;
              return (
                <div
                  key={category}
                  className={`glass-panel p-5 rounded-2xl border ${colors.border} ${colors.bg}`}
                >
                  <h3 className={`text-sm font-bold ${colors.text} mb-3 flex items-center gap-2`}>
                    <Layers className="w-4 h-4" />
                    {category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${colors.badge}`}
                      >
                        <CheckCircle className="w-3 h-3" />
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Note */}
          <div className="mt-6 p-4 bg-slate-900/60 border border-darkBorder rounded-2xl">
            <p className="text-xs text-slate-400 leading-relaxed">
              <span className="font-bold text-slate-300">Note:</span> This is a recommended baseline tech stack for {selectedRole}. 
              Actual requirements vary by company. Always check the JD (Job Description) and tailor your learning accordingly. 
              Focus on the Languages and Frameworks first, then progressively learn DevOps and Cloud tools.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TechStackRecommendation;
