const express = require('express')
const router = express.Router()
const flash = require('connect-flash')
const users = require('./data/users.json')
const { applyLoggedInQueryState } = require('./lib/jobseeker-session')
const applicationFlowRoutes = require('./routes/application-flow')
const {
  applyProfilesCommsQueryState,
  setProfilesRetirementLocals,
  needsProfilesRetirementInterstitial,
  isExemptFromInterstitialGate,
  profilesRetirementNoticeHref
} = require('./lib/profiles-retirement')
const {
  isSignInFlowPath,
  returnUrlFromRequest,
  signInHref,
  jobseekerSignInHref
} = require('./lib/return-url')
router.use(flash())

router.use((req, res, next) => {
  applyLoggedInQueryState(req, users)
  applicationFlowRoutes.applyApplyVariantFromQuery(req)
  applyProfilesCommsQueryState(req)
  setProfilesRetirementLocals(req, res)
  res.locals.referrer = req.query.referrer
  res.locals.query = req.query
  res.locals.homeSearchStack = Object.prototype.hasOwnProperty.call(req.query, 'v2')
  res.locals.homeHeroV1 = Object.prototype.hasOwnProperty.call(req.query, 'v1')
  res.locals.user = req.session.user
  res.locals.flash = req.flash('success') // pass through 'success' messages only

  if (!isSignInFlowPath(req.path)) {
    const returnUrl = returnUrlFromRequest(req)
    res.locals.signInReturnUrl = returnUrl
    res.locals.signInHref = signInHref(returnUrl)
    res.locals.jobseekerSignInHref = jobseekerSignInHref(returnUrl)
  } else {
    res.locals.signInReturnUrl = null
    res.locals.signInHref = '/account/sign-in'
    res.locals.jobseekerSignInHref = '/account/sign-in/jobseeker'
  }

  const requestPath = (req.baseUrl || '') + req.path
  if (requestPath.includes('/jobseekers/job_applications') || requestPath.includes('/jobseekers/saved_jobs')) {
    res.locals.activeNav = 'applications'
  }

  if (
    needsProfilesRetirementInterstitial(req) &&
    !isExemptFromInterstitialGate(req.path) &&
    isProfilesRetirementAccountOrProfilePath(req.path)
  ) {
    return res.redirect(profilesRetirementNoticeHref(cleanProfilesRetirementReturnUrl(req)))
  }

  next()
})

function isProfilesRetirementAccountOrProfilePath (path) {
  return (
    path.startsWith('/jobseekers/') ||
    path.startsWith('/account/') ||
    path.startsWith('/profile') ||
    path.startsWith('/jobalerts/')
  )
}

function cleanProfilesRetirementReturnUrl (req) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(req.query || {})) {
    if (
      key === 'profiles-comms' ||
      key === 'profiles-comms-reset' ||
      key === 'logged-in'
    ) {
      continue
    }
    if (Array.isArray(value)) {
      value.forEach(function (item) {
        params.append(key, item)
      })
    } else if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }
  const query = params.toString()
  return req.path + (query ? '?' + query : '')
}

require('./lib/session-timeout')(router)

require('./routes/account')(router)
require('./routes/onelogin')(router)

require('./routes/profile')(router)
require('./routes/profile-personal-details')(router)
require('./routes/profile-job-preferences')(router)
require('./routes/profile-teaching-status')(router)
require('./routes/profile-qualifications')(router)
require('./routes/profile-work-history')(router)
require('./routes/profile-about')(router)
require('./routes/profile-hide-profile')(router)
require('./routes/profile-references')(router)
require('./routes/profile-equality')(router)
require('./routes/profile-errors')(router)

applicationFlowRoutes(router)
require('./routes/jobs')(router)
require('./routes/jobseeker-guides')(router)
require('./routes/schools')(router)

router.get('/pages/dsi-account-request', (req, res) => {
  res.render('pages/dsi-account-request')
})

router.get('/documentation/project-structure', (req, res) => {
  res.render('documentation/project-structure')
})

router.get('/documentation/navigation-ia', (req, res) => {
  const doc = require('../../data/navigation-ia-signed-in')
  res.render('documentation/navigation-ia', { doc })
})

router.get('/documentation/navigation-ia-tree-1-3', (req, res) => {
  const doc = require('../../data/navigation-ia-signed-in')
  res.render('documentation/navigation-ia-tree', {
    doc,
    tree: doc.iaTrees['1-3']
  })
})

router.get('/documentation/fe-changes-1', (req, res) => {
  res.render('documentation/fe-changes-1.html')
})

router.get('/documentation/fe-mobile-exp-1', (req, res) => {
  res.render('documentation/fe-mobile-exp-1.html')
})

router.get('/documentation/quick-apply-1', (req, res) => {
  const guide = require('./data/quick-apply-1-changes')
  res.render('documentation/quick-apply-1.html', { guide })
})

router.get('/documentation/quick-apply-journey-v13', (req, res) => {
  const buildGuide = require('./data/quick-apply-journey-v13')
  res.render('documentation/quick-apply-journey-v13', { guide: buildGuide() })
})

router.get('/prototypes/apply/religion-cofe-1', (req, res) => {
  res.render('apply/religion_cofe_1')
})

router.get('/documentation/fe-content-changes-1', (req, res) => {
  const guide = require('./data/fe-content-changes-1')
  res.render('documentation/fe-content-changes-1.html', { guide })
})

router.get('/documentation/fe-additional-allowances-3436', (req, res) => {
  const guide = require('./data/fe-additional-allowances-3436')
  res.render('documentation/fe-additional-allowances-3436.html', { guide })
})

router.get('/documentation/profile-changes', (req, res) => {
  const guide = require('./data/profile-changes')
  res.render('documentation/profile-changes.html', { guide })
})

router.get('/documentation/your-account', (req, res) => {
  const guide = require('./data/your-account')
  res.render('documentation/your-account', { guide })
})

router.get('/documentation/previous-names-3521', (req, res) => {
  const guide = require('./data/previous-names-3521')
  res.render('documentation/previous-names-3521', { guide })
})

router.get('/documentation/profiles-retirement-3516', (req, res) => {
  const guide = require('./data/profiles-retirement-3516')
  res.render('documentation/profiles-retirement-3516', { guide })
})

router.get('/documentation/mobile-search-results-first', (req, res) => {
  const guide = require('./data/mobile-search-results-first')
  res.render('documentation/mobile-search-results-first', { guide })
})

router.get('/documentation/job-advert-listing-styles', (req, res) => {
  const guide = require('./data/job-advert-listing-styles')
  const jobs = require('./data/jobs.json')
  const referencePrototypeJobs = guide.prototypeReferenceJobIds
    .map(function (id) {
      return jobs.find(function (job) {
        return job.id === id
      })
    })
    .filter(Boolean)
  res.render('documentation/job-advert-listing-styles.html', { guide, referencePrototypeJobs })
})

//routing for filters
require('./routes/filtering')(router)

const jobAlerts = require('./data/job-alerts')

function asArray (value) {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function filterJobAlerts (alerts, data) {
  const phases = asArray(data['filter-alert-phase'])
  const contracts = asArray(data['filter-alert-contract'])
  const patterns = asArray(data['filter-alert-workingPatterns'])
  const flags = asArray(data['filter-alert-flag'])

  return alerts.filter(alert => {
    if (phases.length && !phases.includes(alert.phase)) return false
    if (contracts.length && !contracts.includes(alert.contract)) return false
    if (patterns.length) {
      const alertPatterns = String(alert.workingPattern || '').split(',').map(part => part.trim())
      if (!patterns.some(pattern => alertPatterns.includes(pattern))) return false
    }
    if (flags.length) {
      const alertFlags = alert.flags || []
      if (!flags.every(flag => alertFlags.includes(flag))) return false
    }
    return true
  })
}

const alertFilterKeys = [
  'filter-alert-phase',
  'filter-alert-contract',
  'filter-alert-workingPatterns',
  'filter-alert-flag'
]

router.get('/jobseeker/job-alert-1', (req, res) => {
  res.render('jobseeker/job-alert-1', {
    alerts: jobAlerts
  })
})

router.get('/jobseeker/job-alert-feedback', (req, res) => {
  const answer = req.query.answer === 'no' ? 'no' : 'yes'
  res.render('jobseeker/job-alert-feedback', {
    answer
  })
})

router.get('/jobseeker/job-alert-unsubscribed', (req, res) => {
  res.render('jobseeker/job-alert-unsubscribed')
})

router.get('/job-alert-via-email', (req, res) => {
  if (req.query['filters-applied'] === 'true') {
    alertFilterKeys.forEach(key => {
      if (req.query[key] === undefined) {
        delete req.session.data[key]
        if (res.locals.data) delete res.locals.data[key]
      }
    })
  }

  const filteredAlerts = filterJobAlerts(jobAlerts, req.session.data || {})
  res.render('jobseeker/job-alert-via-email', {
    alerts: jobAlerts,
    filteredAlerts
  })
})

router.get('/job-alert-via-email/clear-filters', (req, res) => {
  alertFilterKeys.forEach(key => {
    delete req.session.data[key]
  })
  res.redirect('/job-alert-via-email')
})

router.get('/job-alert-via-email/remove-filter', (req, res) => {
  const name = req.query.name
  const value = req.query.value

  if (name && value && alertFilterKeys.includes(name) && req.session.data[name]) {
    const current = req.session.data[name]

    if (Array.isArray(current)) {
      const updated = current.filter(item => item !== value)
      if (updated.length) {
        req.session.data[name] = updated
      } else {
        delete req.session.data[name]
      }
    } else if (current === value) {
      delete req.session.data[name]
    }
  }

  res.redirect('/job-alert-via-email')
})

module.exports = router
