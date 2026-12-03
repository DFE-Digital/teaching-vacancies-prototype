const guide = require('../data/profiles-retirement-3516')

const CASE_BANNER = 'banner'
const CASE_INTERSTITIAL = 'interstitial'
const NOTICE_PATH = '/account/profiles-retirement-notice'

function ensureSessionData (req) {
  if (!req.session.data) req.session.data = {}
  return req.session.data
}

function applyProfilesCommsQueryState (req) {
  const data = ensureSessionData(req)
  const value = req.query['profiles-comms']

  if (value === CASE_BANNER || value === CASE_INTERSTITIAL) {
    data.profilesCommsCase = value
  }

  if (Object.prototype.hasOwnProperty.call(req.query, 'profiles-comms-reset')) {
    data.profilesRetirementAccepted = false
  }
}

function getProfilesCommsCase (req) {
  const data = ensureSessionData(req)
  return data.profilesCommsCase === CASE_INTERSTITIAL ? CASE_INTERSTITIAL : data.profilesCommsCase === CASE_BANNER ? CASE_BANNER : null
}

function isJobseekerSignedIn (req) {
  return !!(req.session && req.session.data && req.session.data.signedIn === true)
}

function hasAcceptedProfilesRetirement (req) {
  return ensureSessionData(req).profilesRetirementAccepted === true
}

function needsProfilesRetirementInterstitial (req) {
  return getProfilesCommsCase(req) === CASE_INTERSTITIAL &&
    isJobseekerSignedIn(req) &&
    !hasAcceptedProfilesRetirement(req)
}

function isProfilesRetirementNoticePath (path) {
  return path === NOTICE_PATH || path.startsWith(NOTICE_PATH + '/')
}

function isExemptFromInterstitialGate (path) {
  if (isProfilesRetirementNoticePath(path)) return true
  if (path.startsWith('/documentation')) return true
  if (path.startsWith('/account/sign-in')) return true
  if (path === '/account/sign-out') return true
  if (path.startsWith('/public') || path.startsWith('/govuk')) return true
  return false
}

function isProfilesRetirementBannerPath (path) {
  if (!path) return false
  if (path.startsWith('/documentation')) return false
  if (isProfilesRetirementNoticePath(path)) return false
  if (path.startsWith('/account/sign-in')) return false

  return (
    path.startsWith('/jobseekers/') ||
    path.startsWith('/account/') ||
    path.startsWith('/profile') ||
    path.startsWith('/jobalerts/')
  )
}

function shouldShowProfilesRetirementBanner (req) {
  return getProfilesCommsCase(req) === CASE_BANNER &&
    isJobseekerSignedIn(req) &&
    isProfilesRetirementBannerPath(req.path)
}

function profilesRetirementNoticeHref (returnUrl) {
  const params = new URLSearchParams({
    'profiles-comms': CASE_INTERSTITIAL
  })
  if (returnUrl) {
    params.set('returnUrl', returnUrl)
  }
  return NOTICE_PATH + '?' + params.toString()
}

function redirectAfterJobseekerSignIn (req, res, destination) {
  const target = destination || '/jobseekers/account'
  if (needsProfilesRetirementInterstitial(req)) {
    return res.redirect(profilesRetirementNoticeHref(target))
  }
  return res.redirect(target)
}

function acceptProfilesRetirement (req) {
  ensureSessionData(req).profilesRetirementAccepted = true
}

function setProfilesRetirementLocals (req, res) {
  const caseId = getProfilesCommsCase(req)
  res.locals.profilesRetirement = guide.copy
  res.locals.profilesCommsCase = caseId
  res.locals.showProfilesRetirementBanner = shouldShowProfilesRetirementBanner(req)
  res.locals.needsProfilesRetirementInterstitial = needsProfilesRetirementInterstitial(req)
}

module.exports = {
  CASE_BANNER,
  CASE_INTERSTITIAL,
  NOTICE_PATH,
  copy: guide.copy,
  applyProfilesCommsQueryState,
  getProfilesCommsCase,
  needsProfilesRetirementInterstitial,
  isExemptFromInterstitialGate,
  isProfilesRetirementBannerPath,
  shouldShowProfilesRetirementBanner,
  profilesRetirementNoticeHref,
  redirectAfterJobseekerSignIn,
  acceptProfilesRetirement,
  setProfilesRetirementLocals
}
