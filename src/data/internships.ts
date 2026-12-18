import { Internship } from './types';

export const internships: Internship[] = [
  {
    id: 'maincrafts-ml-intern',
    role: 'Machine Learning Intern',
    company: 'Maincrafts Technology',
    period: '24 May 2026 – 24 Jun 2026',
    duration: '1 month',
    workMode: 'Remote',
    location: 'Remote · India',
    teamSize: 'AI/ML Team (Intern ID: MT4116)',
    isCurrent: false,
    shortDescription: 'California Housing regression pipeline',
    bullets: [
      'Built a California Housing regression pipeline with 20,640 samples, 8 features and an 80:20 split.',
      'Linear Regression baseline: MAE 0.5332, RMSE 0.7456, R² 0.5758.',
      'Compared Linear Regression, Ridge and Decision Tree with scaling, cross-validation and GridSearchCV.',
      'Selected Ridge for validation stability and interpretability.',
      'Serialized the model with Joblib and documented the reproducible workflow.',
      // TODO(Aswin) Supply tuned Ridge MAE, RMSE and R² or confirm none.
    ],
    technologies: ['Scikit-learn', 'Joblib'],
    outcome: 'Selected Ridge for validation stability and interpretability.',
    certificateUrl: '/documents/maincrafts-internship-certificate.pdf',
    letterOfRecommendationUrl: '/documents/maincrafts-letter-of-recommendation.pdf',
    companyWebsiteUrl: 'https://maincrafts.com',
    logo: {
      src: '/assets/maincrafts.com.png',
      alt: 'Maincrafts Technology Logo',
    },
    verification: 'verified',
  },
];
