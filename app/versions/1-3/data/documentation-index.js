/**
 * Contents for /documentation (GOV.UK browse layout — gov.uk/browse/benefits)
 */

module.exports = {
  lead:
    'Design reviews and change plans for the jobseeker prototype (v1.3). Tech stack and project structure are listed under Topics.',

  recentWork: [
    {
      href: '/documentation/profiles-retirement-3516',
      text: 'Profiles retirement communications (#3516)'
    },
    {
      href: '/documentation/mobile-search-results-first',
      text: 'Mobile search — vacancies first'
    },
    {
      href: '/documentation/previous-names-3521',
      text: 'Previous last name or names (#3521)'
    },
    {
      href: '/documentation/your-account',
      text: 'Your account hub'
    },
    {
      href: '/documentation/quick-apply-journey-v13',
      text: 'Quick Apply journey map (v1.3)'
    },
    {
      href: '/documentation/fe-additional-allowances-3436',
      text: 'Remove additional allowances for colleges (#3436)'
    },
    {
      href: '/documentation/navigation-ia',
      text: 'Signed-in navigation and IA'
    },
    {
      href: '/documentation/job-advert-listing-styles',
      text: 'Job advert listing styles'
    },
    {
      href: '/documentation/profile-changes',
      text: 'Profile changes'
    },
    {
      href: '/documentation/quick-apply-1',
      text: 'Quick Apply for further education'
    },
    {
      href: '/documentation/fe-content-changes-1',
      text: 'FE Quick Apply content parity'
    }
  ],

  topics: [
    {
      href: '/documentation/profiles-retirement-3516',
      title: 'Profiles retirement communications (#3516)',
      description:
        'Two cases for telling jobseekers schools can no longer see their profile — Important banner vs post–sign-in interstitial with T&C checkbox (retired from 1 February 2027).'
    },
    {
      href: '/documentation/mobile-search-results-first',
      title: 'Mobile search — vacancies first',
      description:
        'Mobile job search experiment: show vacancy cards before filter and change-search controls; server-side result counts and ?search-controls-first control.'
    },
    {
      href: '/documentation/previous-names-3521',
      title: 'Previous last name or names (#3521)',
      description:
        'KCSIE-related previous last name collection in Quick Apply Personal details and Your details — Yes/No prompt, validation, profile prefill, and review.'
    },
    {
      href: '/documentation/fe-additional-allowances-3436',
      title: 'Remove additional allowances for colleges (#3436)',
      description:
        'FE parity ticket #3436 — hide Additional allowances on college and FE job listings; Quick Apply unchanged. Screenshots and implementation notes.'
    },
    {
      href: '/documentation/your-account',
      title: 'Your account hub',
      description:
        'Design spec for the signed-in account landing page — header, featured task links, icon tile colours, SVG downloads, and prototype destinations.'
    },
    {
      href: '/documentation/navigation-ia',
      title: 'Signed-in navigation and IA',
      description:
        'Navigation options for signed-in jobseekers in versions 1.0, 1.1, 1.2 and 1.3 — service navigation, Your account hub, and MOJ sub navigation.'
    },
    {
      href: '/documentation/job-advert-listing-styles',
      title: 'Job advert listing styles',
      description:
        'Live production listing patterns for faith, special, and mainstream schools; salary variants; open questions for search and job alerts.'
    },
    {
      href: '/documentation/profile-changes',
      title: 'Profile changes',
      description:
        'Four signed-in areas, shared H1/sub-nav/H2 layout for Applications and Your account, job alerts and notifications (RP01–RP07).'
    },
    {
      href: '/documentation/quick-apply-journey-v13',
      title: 'Quick Apply journey map (v1.3)',
      description:
        'Table of journey steps from job listing through Apply for this job to confirmation — mapped to prototype routes and JS1–JS24 labels.'
    },
    {
      href: '/documentation/quick-apply-1',
      title: 'Quick Apply for further education',
      description:
        'Design review with analysis, suggested changes, and Playwright screenshots in a GOV.UK guide layout.'
    },
    {
      href: '/documentation/fe-content-changes-1',
      title: 'FE Quick Apply content parity',
      description:
        'Design change log from 9 October 2026 with section-by-section screenshots of schools and colleges copy updates.'
    },
    {
      href: 'https://manage-teaching-jobs-prototype.herokuapp.com/documentation/about',
      title: 'Hiring staff prototype documentation',
      description:
        'About the manage teaching jobs prototype — posting vacancies, applications, and hiring workflows (separate repo).',
      external: true
    },
    {
      href: '/documentation/about',
      title: 'Tech stack, mock data, and page flows',
      description:
        'How the Prototype Kit is configured, what the JSON fixtures look like, and Mermaid diagrams for main journeys.'
    },
    {
      href: '/documentation/project-structure',
      title: 'Project structure',
      description:
        'Versioning at /1-0 and /1-1, route modules, views folders, mock data, and the hiring staff sibling repository.'
    }
  ]
}
