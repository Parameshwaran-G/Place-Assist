const roleKeywords = [
  {
    title: 'Software Engineer',
    description: 'Generalist software engineering role focusing on algorithmic problem solving, software design, and full-cycle development.',
    expectedKeywords: ['DSA', 'OOP', 'System Design', 'Git', 'SQL', 'Python', 'Java', 'JavaScript', 'SDLC', 'Unit Testing', 'Linux'],
    coreConcepts: ['Data Structures', 'Algorithms', 'Object-Oriented Programming', 'Relational Databases', 'System Design', 'Version Control', 'Agile Methodologies']
  },
  {
    title: 'Java Developer',
    description: 'Backend role focusing on building enterprise applications using Java, Spring ecosystem, and relational databases.',
    expectedKeywords: ['Java', 'OOP', 'Collections', 'JDBC', 'Spring Boot', 'REST API', 'Microservices', 'SQL', 'Git', 'Maven', 'JUnit', 'Docker', 'Hibernate', 'JPA'],
    coreConcepts: ['Multithreading', 'JVM Internals', 'Dependency Injection', 'RESTful Architectures', 'ORM & JPA', 'Microservice Design Patterns', 'SQL Query Optimization']
  },
  {
    title: 'Frontend Developer',
    description: 'Client-side web developer building interactive, performant, and responsive interfaces using modern JavaScript frameworks.',
    expectedKeywords: ['HTML5', 'CSS3', 'JavaScript', 'ES6', 'React', 'Redux', 'Tailwind CSS', 'Vite', 'Responsive Design', 'RESTful APIs', 'Git', 'TypeScript', 'Jest'],
    coreConcepts: ['DOM Manipulation', 'State Management', 'Component Lifecycle', 'Virtual DOM', 'Semantic HTML', 'CSS Grid & Flexbox', 'API Integration']
  },
  {
    title: 'Backend Developer',
    description: 'Server-side programmer designing API architectures, database management systems, and backend services.',
    expectedKeywords: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'REST APIs', 'GraphQL', 'Microservices', 'Docker', 'Git', 'JWT', 'Redis', 'AWS', 'Unit Testing'],
    coreConcepts: ['Asynchronous Programming', 'Database Indexing', 'API Gateway', 'Authentication & Authorization', 'Caching Strategies', 'Message Queues', 'Middleware']
  },
  {
    title: 'Full Stack Developer',
    description: 'Versatile engineer managing both client-side UI frameworks and backend server architectures.',
    expectedKeywords: ['React', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'REST APIs', 'Git', 'CSS', 'Tailwind CSS', 'Docker', 'AWS', 'System Design', 'TypeScript'],
    coreConcepts: ['Full Stack Architecture', 'Client-Server Communication', 'Database Integration', 'End-to-End Testing', 'Web Security', 'Cloud Deployment']
  },
  {
    title: 'Data Analyst',
    description: 'Data professional interpreting complex datasets to assist businesses in making data-driven decisions.',
    expectedKeywords: ['SQL', 'Python', 'Pandas', 'Excel', 'Tableau', 'Power BI', 'Statistics', 'Data Cleaning', 'Data Visualization', 'ETL', 'A/B Testing'],
    coreConcepts: ['Descriptive Statistics', 'Data Querying', 'Dashboard Design', 'Statistical Significance', 'Data Wrangling', 'Regression Analysis']
  },
  {
    title: 'Data Engineer',
    description: 'Data infrastructure expert building scalable pipelines, data warehouses, and handling large data flows.',
    expectedKeywords: ['SQL', 'Python', 'Apache Spark', 'Hadoop', 'ETL', 'Data Warehousing', 'Big Data', 'AWS', 'Snowflake', 'Kafka', 'Airflow', 'NoSQL'],
    coreConcepts: ['Data Pipeline Orchestration', 'Distributed Computing', 'Batch & Stream Processing', 'Data Modeling', 'Schema on Write vs Schema on Read']
  },
  {
    title: 'AI Engineer',
    description: 'Specialist integrating artificial intelligence models, Large Language Models (LLMs), and prompt pipelines into software products.',
    expectedKeywords: ['Python', 'Gemini API', 'OpenAI API', 'PyTorch', 'TensorFlow', 'LLMs', 'Prompt Engineering', 'Vector Databases', 'LangChain', 'RAG', 'Machine Learning'],
    coreConcepts: ['Retrieval Augmented Generation', 'Transformer Architectures', 'Semantic Search', 'Embedding Vectors', 'Fine Tuning Processes', 'Prompt Orchestration']
  },
  {
    title: 'Machine Learning Engineer',
    description: 'AI scientist building, training, and deploying custom predictive ML models to production.',
    expectedKeywords: ['Python', 'Scikit-Learn', 'TensorFlow', 'PyTorch', 'Linear Algebra', 'Statistics', 'Feature Engineering', 'MLOps', 'SQL', 'Model Deployment', 'Docker'],
    coreConcepts: ['Supervised & Unsupervised Learning', 'Model Evaluation Metrics', 'Hyperparameter Tuning', 'Neural Networks', 'Overfitting & Underfitting', 'Data Scaling']
  },
  {
    title: 'DevOps Engineer',
    description: 'Infrastructure automation engineer optimizing software delivery pipelines, systems stability, and cloud orchestrations.',
    expectedKeywords: ['Linux', 'Git', 'Docker', 'Kubernetes', 'Jenkins', 'CI/CD', 'AWS', 'Terraform', 'Ansible', 'Prometheus', 'Grafana', 'Shell Scripting', 'YAML'],
    coreConcepts: ['Infrastructure as Code (IaC)', 'Continuous Integration/Deployment', 'Container Orchestration', 'Log Monitoring & Alerting', 'Microservice Deployment']
  },
  {
    title: 'Cloud Engineer',
    description: 'Cloud systems architect building secure, high-availability, and optimized cloud network services.',
    expectedKeywords: ['AWS', 'Azure', 'GCP', 'Terraform', 'Linux', 'Networking', 'Docker', 'IAM', 'VPC', 'Serverless', 'Cloud Security'],
    coreConcepts: ['High Availability & Fault Tolerance', 'Identity & Access Management', 'Virtual Private Clouds', 'Serverless Compute', 'Load Balancing', 'Cloud Cost Management']
  },
  {
    title: 'Salesforce Developer',
    description: 'Enterprise developer configuring CRM systems and custom business logic on the Salesforce platform.',
    expectedKeywords: ['Apex', 'Visualforce', 'LWC', 'SOQL', 'SOSL', 'Salesforce Integration', 'Triggers', 'Workflows', 'Process Builder'],
    coreConcepts: ['Apex Programming', 'Declarative vs Programmatic Customization', 'CRM Schema Customization', 'Governor Limits', 'LWC Components']
  },
  {
    title: 'SAP ABAP Developer',
    description: 'ERP engineer writing custom code inside SAP systems to customize core business modules.',
    expectedKeywords: ['ABAP', 'SAP NetWeaver', 'SAP HANA', 'OOP ABAP', 'ALV Reports', 'BADI', 'BAPI', 'Web Dynpro', 'Dictionary', 'Smartforms'],
    coreConcepts: ['ERP Software Architecture', 'SAP Database Modeling', 'Custom Event Handlers', 'Interface Implementations', 'Performance Tuning ABAP']
  },
  {
    title: 'Cyber Security Engineer',
    description: 'Security expert auditing applications, managing network firewalls, and implementing zero-trust policies.',
    expectedKeywords: ['Network Security', 'Cryptography', 'Ethical Hacking', 'Firewalls', 'Penetration Testing', 'OWASP Top 10', 'Linux', 'Incident Response', 'Wireshark', 'SIEM'],
    coreConcepts: ['Zero Trust Architecture', 'Vulnerability Assessment', 'Encryption Standardizations', 'Identity Providers & SSO', 'Threat Vector Auditing']
  },
  {
    title: 'Mobile App Developer',
    description: 'Cross-platform or native application developer building high-fidelity client mobile applications.',
    expectedKeywords: ['Flutter', 'React Native', 'Swift', 'Kotlin', 'iOS', 'Android SDK', 'REST APIs', 'Firebase', 'State Management', 'App Store Deployment'],
    coreConcepts: ['Mobile Performance Optimization', 'Cross-Platform Interoperability', 'Native Bridges', 'Local Storage Mechanisms', 'Asynchronous State Management']
  }
];

module.exports = roleKeywords;
