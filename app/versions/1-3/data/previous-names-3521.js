/**
 * Trello #3521 — previous last name on apply Personal details and Your details (v1.3)
 */

const EXAMPLE_APPLY_PD = '/jobs/676686861/apply/personal-details'

module.exports = {
  guideTitle: 'Previous last name or names (#3521)',
  guideDescription:
    'Prototype for KCSIE-related collection of previous last names: user is asked explicitly in Quick Apply and can save an answer on Your details for reuse on future applications.',
  ticketId: '3521',
  prototypePaths: {
    applyPersonalDetails: EXAMPLE_APPLY_PD,
    yourDetails: '/account/personal-details',
    editPreviousNames: '/account/personal-details/previous-names',
    applyReview: '/jobs/676686861/apply/review'
  },
  userStory:
    'As a jobseeker, I may have a previous last name. Teaching Vacancies must ask whether my last name has changed so schools can record it for safeguarding checks.',
  successCriteria: [
    'Signed-in jobseekers are prompted with Yes/No before entering previous names.',
    'If Yes, they can enter previous legal names with clear hint text.',
    'Answer can be saved on Your details and prefilled on new applications.',
    'Review application shows the answer before submit.'
  ],
  question: {
    legend: 'Have you used a different last name before?',
    hint: 'For example, after marriage, divorce, a deed poll or adoption.',
    followUpLabel: 'Previous legal names',
    followUpHint:
      'Enter all your previous legal first names or last names. We need this information for safeguarding checks. Use commas to separate the names.'
  },
  validation: [
    'Yes/No must be selected.',
    'If Yes, previous legal names is required.'
  ],
  sessionFields: {
    profile: ['usedPreviousLastName', 'previousNames'],
    application: ['usedPreviousLastName', 'previousNames']
  },
  implementation: {
    applyView: 'views/apply/flow/personal-details.njk',
    applyRoutes: 'routes/application-flow.js',
    profileView: 'views/account/personal-details/previous-names.njk',
    profileRoutes: 'routes/account.js',
    lib: 'lib/personal-details.js'
  },
  labels: ['Content', 'Design']
}