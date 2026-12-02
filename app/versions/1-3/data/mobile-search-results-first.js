/**
 * Mobile search results-first experiment (v1.3)
 */

module.exports = {
  guideTitle: 'Mobile search — vacancies first',
  guideDescription:
    'Prototype experiment: on mobile, jobseekers see vacancy cards before repeated search controls. Default on v1.3 search results; use ?search-controls-first for the previous layout.',
  problemStatement:
    'How might we help mobile jobseekers spend more time browsing relevant vacancies and less time navigating search controls?',
  prototypePaths: {
    resultsFirst: '/search/home?location=London',
    controlLayout: '/search/home?location=London&search-controls-first',
    jobsHome: '/jobs'
  },
  behaviours: [
    'Server counts listed jobs and sets app-jobs-listing--has-results (no JS flash of the full search form).',
    'Default results-first on viewports under 630px: vacancy list before Filter jobs and Change your search.',
    'Duplicate grey search form hidden when results exist; keywords stay in collapsed Change your search.',
    'Filter jobs opens the existing overlay; panel starts hidden on mobile.'
  ],
  implementation: {
    listingLib: 'lib/search-results-listing.js',
    routes: 'routes/filtering.js',
    view: 'views/jobs/search/filter.njk',
    styles: 'app/assets/sass/version-1-3.scss'
  }
}