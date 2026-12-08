/**
 * Trello #3516 — communicate that jobseeker profiles are no longer visible to hiring staff (v1.3)
 */

const copy = {
  bannerHeading: 'Your profile is no longer visible to schools',
  bannerBody:
    'We’re retiring profiles. Schools can no longer see your profile. A simpler way to keep your account details for job applications is coming soon.',
  interstitialTitle: 'Changes to your profile',
  interstitialIntro:
    'We’re retiring profiles. Schools can no longer see your profile.',
  interstitialReplacement:
    'A simpler way to keep your account details for job applications is coming soon.',
  interstitialTimingNote:
    'Profiles will be retired from 1 February 2027.',
  termsCheckboxLabel: 'I agree to the Teaching Vacancies terms and conditions',
  termsCheckboxHint: 'You must agree before you continue.',
  continueButton: 'Continue'
}

module.exports = {
  guideTitle: 'Profiles retirement communications (#3516)',
  guideDescription:
    'Two prototype cases for telling signed-in jobseekers that schools can no longer see their profile: an Important banner (no T&C enforcement) versus a post–sign-in interstitial with a required T&C checkbox.',
  ticketId: '3516',
  labels: ['Dev', 'Design', 'Content'],
  userNeed:
    'Jobseekers worry that incorrect or outdated profile information may still be visible to schools. We need to tell them we’re retiring profiles, that schools can no longer see their profile, and that a simpler way to keep account details is coming. Profiles will be retired from 1 February 2027.',
  successCriteria: [
    'Case 1 shows an Important notification banner on signed-in account-area pages and legacy Profile routes.',
    'Case 1 cannot enforce terms and conditions acceptance.',
    'Case 2 interrupts once after sign-in with copy, a T&C checkbox, and Continue.',
    'Case 2 blocks progress until the checkbox is accepted.',
    'Both cases share the same retirement messaging, including retirement from 1 February 2027 on the interstitial.'
  ],
  copy,
  cases: [
    {
      id: 'banner',
      name: 'Case 1 — Banner',
      summary:
        'Important GOV.UK notification banner on account-area and Profile pages. Awareness only — no T&C checkbox.',
      canEnforceTerms: false,
      placement:
        'All signed-in account-area pages (Applications, saved jobs, job alerts, notifications, Your account / details / help) and legacy Profile routes.',
      tryHref:
        '/jobseekers/account?logged-in&profiles-comms=banner&profiles-comms-reset=1',
      tryLabel: 'Try Case 1 — banner on Your account',
      secondaryTryHref: '/profile?logged-in&profiles-comms=banner&profiles-comms-reset=1',
      secondaryTryLabel: 'Try Case 1 — banner on Profile'
    },
    {
      id: 'interstitial',
      name: 'Case 2 — Interstitial',
      summary:
        'Full page after sign-in with retirement copy, link to terms, required checkbox, and Continue. Enforces acceptance before the destination.',
      canEnforceTerms: true,
      placement:
        'Once after jobseeker sign-in (or when Case 2 is activated), before the intended destination.',
      tryHref:
        '/account/profiles-retirement-notice?logged-in&profiles-comms=interstitial&profiles-comms-reset=1&returnUrl=/jobseekers/account',
      tryLabel: 'Try Case 2 — interstitial with T&Cs'
    }
  ],
  comparison: [
    {
      aspect: 'T&C enforcement',
      banner: 'No — banner is informational only',
      interstitial: 'Yes — required checkbox before Continue'
    },
    {
      aspect: 'Interruptiveness',
      banner: 'Low — user can ignore and keep browsing',
      interstitial: 'High — blocks until accepted'
    },
    {
      aspect: 'Placement',
      banner: 'Account-area pages + legacy Profile',
      interstitial: 'After sign-in, then resume return URL'
    },
    {
      aspect: 'Best when',
      banner: 'You only need awareness messaging',
      interstitial: 'Legal/product need acceptance of updated terms'
    }
  ],
  openQuestions: [
    'Should this apply to all signed-in jobseekers, or only those who had a Profile? (Prototype currently shows for all signed-in users in the selected case.)',
    'Should we also send an email instead of, or as well as, in-product messaging?',
    'Do users need an explicit “I’ve seen this” control on the banner case?',
    'What do we call the streamlined replacement in live content once the product name is agreed?'
  ],
  related: [
    { href: '/documentation/profile-changes', text: 'Profile changes (RP07 — remove Profile)' },
    { href: '/documentation/your-account', text: 'Your account hub' },
    { href: '/documentation', text: 'Documentation contents' }
  ],
  prototypePaths: {
    accountHub: '/jobseekers/account',
    profile: '/profile',
    interstitial: '/account/profiles-retirement-notice',
    terms: '/pages/terms-and-conditions'
  }
}
