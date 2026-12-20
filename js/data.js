/**
 * ============================================================================
 * PORTFOLIO DATA CONFIGURATION (Editable by Markos Tadele Mamo)
 * ============================================================================
 * Update your skills, projects, education, experience, and contact info here.
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  // 1. Technical Skills
  skills: [
    {
      category: 'Programming Languages',
      icon: '{ }',
      items: [
        { name: 'Java', level: 80 },
        { name: 'C++', level: 75 },
        { name: 'JavaScript', level: 80 },
      ],
    },
    {
      category: 'Web Development',
      icon: '</>',
      items: [
        { name: 'HTML5', level: 90 },
        { name: 'CSS3', level: 85 },
        { name: 'JavaScript', level: 80 },
      ],
    },
    {
      category: 'Database',
      icon: 'DB',
      items: [
        { name: 'MySQL', level: 78 },
      ],
    },
    {
      category: 'Tools',
      icon: '⚙',
      items: [
        { name: 'Git', level: 80 },
        { name: 'GitHub', level: 82 },
        { name: 'VS Code', level: 90 },
      ],
    },
  ],

  // 2. Projects
  projects: [
    {
      title: 'Airline Booking System',
      description: 'Built using Object-Oriented Programming (OOP) concepts in Java.',
      technologies: ['Java', 'OOP'],
      githubUrl: '',
      liveUrl: '',
    },
    {
      title: 'Expense Tracker',
      description: 'Expense tracking web application.',
      technologies: ['HTML', 'CSS', 'Java', 'FastAPI'],
      githubUrl: '',
      liveUrl: '',
    },
  ],

  // 3. Education
  education: {
    university: 'Hawassa University',
    location: 'Hawassa, Ethiopia',
    degree: 'Bachelor of Science (B.Sc.) in Information Systems',
    status: 'Expected Graduation: 2027/28',
    coursework: [
      'Data Structures & Algorithms',
      'Database Management Systems (MySQL)',
      'Web Programming (HTML, CSS, JS)',
      'Object-Oriented Programming (Java)',
      'Structured Programming (C++)',
    ],
    achievements: [
      'Academic studies & hands-on Information Systems projects',
      'Continuous self-directed practice in web development',
    ],
  },

  // 4. Experience
  experience: {
    enabled: true,
    items: [
      {
        role: 'Personal & Academic Development',
        organization: 'Hawassa University & Self-Directed Practice',
        period: 'Ongoing',
        category: 'Information Systems',
        description:
          'Building practical digital solutions, practicing Java, C++, and web development (HTML5, CSS3, JavaScript), and designing relational databases with MySQL.',
      },
    ],
  },

  // 5. Contact & Social Links
  contact: {
    name: 'Markos Tadele Mamo',
    email: 'markostadele71@gmail.com',
    githubDisplay: 'github.com/markostadele71-cloud',
    githubUrl: 'https://github.com/markostadele71-cloud',
    linkedinDisplay: 'linkedin.com/in/markos-tadele',
    linkedinUrl:
      'https://www.linkedin.com/in/markos-tadele-858a5b449?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    location: 'Hawassa, Ethiopia',
  },
};
