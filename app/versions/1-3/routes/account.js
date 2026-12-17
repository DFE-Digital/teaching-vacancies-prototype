const schools = require('../data/orgs.json')
const users = require('../data/users.json')
const englandTowns = require('../data/england-towns')
const englandTownsJson = englandTowns.englandTownsJson
const {
  ensureJobseekerAlerts,
  importGuestAlertOnRegister,
  addJobAlertFromForm,
  updateAlertFromForm,
  findAlert,
  getAlertEditForm,
  ensureSignedInJobseeker,
  applyQuickApplyDemoIdentity,
  isQuickApplyDemoUser
} = require('../lib/jobseeker-session')
const {
  getTrn,
  setTrn,
  formatTrnForDisplay,
  validateTrn,
  validateName,
  nameErrorSummaryList,
  trnErrorSummaryList,
  validatePhoneNumber,
  phoneNumberErrorSummaryList,
  applyDemoPersonalDetails,
  normaliseNiNumber,
  validateJobseekerProfileCapture,
  validateJobseekerProfileCaptureV2,
  validateJobseekerProfileCaptureTrnPostcode,
  validateDateOfBirth,
  validateNationalInsuranceNumber,
  validateTownAndPostcode,
  validatePostcodeRequired,
  normalisePostcode,
  resolveLocationOnProfile,
  dateOfBirthErrorSummaryList,
  niErrorSummaryList,
  locationErrorSummaryList,
  jobseekerProfileCaptureErrorSummaryList,
  jobseekerProfileCaptureV2ErrorSummaryList,
  jobseekerProfileCaptureTrnPostcodeErrorSummaryList,
  formatDateOfBirthForDisplay,
  formatNiForDisplay,
  formatTownForDisplay,
  formatPostcodeForDisplay,
  validatePreviousLastName,
  previousLastNameErrorSummaryList,
  normalisePreviousLastNameFields,
  formatPreviousNamesForDisplay,
  previousNamesEditHref,
  previousNamesHaveBeenProvided
} = require('../lib/personal-details')

function safeReturnTo (value) {
  if (!value || typeof value !== 'string') return null
  const path = value.split('?')[0]
  if (path === '/account/personal-details') return path
  if (path === '/account/personal-details/previous-names') return path
  if (/^\/jobs\/[^/]+\/apply\/personal-details$/.test(path)) return path
  return null
}

function redirectAfterPersonalDetailsSave (req, res) {
  const returnTo = safeReturnTo(req.body.returnTo || req.query.returnTo)
  if (returnTo) {
    return res.redirect(returnTo)
  }
  return res.redirect('/account/personal-details')
}

function isPreviousNamesV2 (req) {
  return Object.prototype.hasOwnProperty.call(req.query || {}, 'v2')
}

function previousNamesFormAction (isV2) {
  return isV2
    ? '/account/personal-details/previous-names?v2'
    : '/account/personal-details/previous-names'
}

function findQuickApplyDemoUser () {
  return users.find(user =>
    user.emailAddress === 'joe.bloggs@email.com' ||
    user.emailAddress === 'jbloggs@example.com'
  ) || users[0]
}

function ensurePrototypeSignedIn (req) {
  if (!req.session.user) {
    req.session.user = findQuickApplyDemoUser()
  }
  req.session.data.signedIn = true
  if (!req.session.user.profile) req.session.user.profile = {}
}

/** Seed Joe Bloggs (and related demo fields) and mark profile capture complete. */
function seedJobseekerSignInProfile (user) {
  if (!user) return
  if (!user.profile) user.profile = {}
  applyDemoPersonalDetails(user.profile)
  if (isQuickApplyDemoUser(user)) {
    applyQuickApplyDemoIdentity(user)
  }
  user.profile.profileCaptureComplete = true
}

function renderAddYourDetails (req, res, options) {
  const profile = (req.session.user && req.session.user.profile) || {}
  resolveLocationOnProfile(profile)
  const reposted = options.reposted === true
  const previousNamesNamesOnly = previousNamesHaveBeenProvided(profile)
  res.render('account/add-your-details', {
    firstName: reposted && options.firstName != null ? options.firstName : '',
    lastName: reposted && options.lastName != null ? options.lastName : '',
    usedPreviousLastName: previousNamesNamesOnly
      ? 'Yes'
      : (reposted && options.usedPreviousLastName != null ? options.usedPreviousLastName : ''),
    previousNames: reposted && options.previousNames != null
      ? options.previousNames
      : (previousNamesNamesOnly ? (profile.previousNames || '') : ''),
    previousNamesNamesOnly,
    phoneNumber: reposted && options.phoneNumber != null ? options.phoneNumber : '',
    trn: reposted && options.trn != null ? options.trn : '',
    postcode: reposted && options.postcode != null ? options.postcode : '',
    errors: options.errors || {},
    errorList: options.errorList || [],
    englandTownsJson
  })
}

function renderChangeYourDetails (req, res, options) {
  const profile = (req.session.user && req.session.user.profile) || {}
  resolveLocationOnProfile(profile)
  const reposted = options.reposted === true
  const returnTo = safeReturnTo(options.returnTo || req.query.returnTo || req.body.returnTo)
  const previousNamesNamesOnly = previousNamesHaveBeenProvided(profile)
  res.render('account/change-your-details', {
    firstName: reposted && options.firstName != null ? options.firstName : (profile.firstName || ''),
    lastName: reposted && options.lastName != null ? options.lastName : (profile.lastName || ''),
    usedPreviousLastName: previousNamesNamesOnly
      ? 'Yes'
      : (reposted && options.usedPreviousLastName != null ? options.usedPreviousLastName : ''),
    previousNames: reposted && options.previousNames != null
      ? options.previousNames
      : (previousNamesNamesOnly ? (profile.previousNames || '') : ''),
    previousNamesNamesOnly,
    phoneNumber: reposted && options.phoneNumber != null ? options.phoneNumber : (profile.phoneNumber || ''),
    trn: reposted && options.trn != null ? options.trn : getTrn(profile),
    postcode: reposted && options.postcode != null ? options.postcode : (profile.postcode || ''),
    returnTo,
    errors: options.errors || {},
    errorList: options.errorList || [],
    englandTownsJson
  })
}

function handleChangeYourDetailsPost (req, res) {
  const returnTo = safeReturnTo(req.body.returnTo)
  const profileForPreviousNames = (req.session.user && req.session.user.profile) || {}
  const previousNamesNamesOnly = previousNamesHaveBeenProvided(profileForPreviousNames)
  const previousFields = normalisePreviousLastNameFields(
    previousNamesNamesOnly ? 'Yes' : req.body.usedPreviousLastName,
    req.body.previousNames
  )
  const fields = {
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    usedPreviousLastName: previousFields.usedPreviousLastName,
    previousNames: previousFields.previousNames,
    phoneNumber: req.body.phoneNumber,
    trn: req.body.trn,
    postcode: req.body.postcode
  }

  const { errors } = validateJobseekerProfileCaptureTrnPostcode(fields)
  Object.assign(
    errors,
    validatePreviousLastName(fields.usedPreviousLastName, fields.previousNames)
  )
  if (Object.keys(errors).length) {
    const errorList = []
    if (errors.firstName) errorList.push({ text: errors.firstName, href: '#firstName' })
    if (errors.lastName) errorList.push({ text: errors.lastName, href: '#lastName' })
    errorList.push(...previousLastNameErrorSummaryList(errors))
    if (errors.phoneNumber) errorList.push({ text: errors.phoneNumber, href: '#phoneNumber' })
    if (errors.postcode) errorList.push({ text: errors.postcode, href: '#postcode' })
    if (errors.trn) errorList.push({ text: errors.trn, href: '#trn' })
    return renderChangeYourDetails(req, res, {
      ...fields,
      returnTo,
      reposted: true,
      errors,
      errorList
    })
  }

  const profile = req.session.user.profile
  profile.firstName = fields.firstName.trim()
  profile.lastName = fields.lastName.trim()
  profile.usedPreviousLastName = fields.usedPreviousLastName
  profile.previousNames = fields.previousNames
  const phoneValue = (fields.phoneNumber || '').trim()
  if (phoneValue) {
    profile.phoneNumber = phoneValue
  } else {
    delete profile.phoneNumber
  }
  setTrn(profile, fields.trn)
  profile.trnProvided = !!getTrn(profile)
  const postcodeValue = (fields.postcode || '').trim()
  if (postcodeValue) {
    profile.postcode = normalisePostcode(postcodeValue)
    profile.postcodeProvided = true
  } else {
    delete profile.postcode
    profile.postcodeProvided = false
  }
  delete profile.townOrPostcode
  profile.profileCaptureComplete = true

  if (returnTo) {
    return res.redirect(returnTo)
  }
  return res.redirect('/account/personal-details')
}

function handleAddYourDetailsWithoutDobPost (req, res) {
  if (req.body.skip === 'true') {
    const profile = req.session.user.profile
    applyDemoPersonalDetails(profile)
    profile.profileCaptureComplete = true
    req.session.data.personalDetailsCaptureComplete = true
    return redirectAfterProfileCapture(req, res)
  }

  const profileForPreviousNames = (req.session.user && req.session.user.profile) || {}
  const previousNamesNamesOnly = previousNamesHaveBeenProvided(profileForPreviousNames)
  const previousFields = normalisePreviousLastNameFields(
    previousNamesNamesOnly ? 'Yes' : req.body.usedPreviousLastName,
    req.body.previousNames
  )
  const fields = {
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    usedPreviousLastName: previousFields.usedPreviousLastName,
    previousNames: previousFields.previousNames,
    phoneNumber: req.body.phoneNumber,
    trn: req.body.trn,
    postcode: req.body.postcode
  }

  const { errors } = validateJobseekerProfileCaptureTrnPostcode(fields)
  Object.assign(
    errors,
    validatePreviousLastName(fields.usedPreviousLastName, fields.previousNames)
  )
  if (Object.keys(errors).length) {
    const errorList = []
    if (errors.firstName) errorList.push({ text: errors.firstName, href: '#firstName' })
    if (errors.lastName) errorList.push({ text: errors.lastName, href: '#lastName' })
    errorList.push(...previousLastNameErrorSummaryList(errors))
    if (errors.phoneNumber) errorList.push({ text: errors.phoneNumber, href: '#phoneNumber' })
    if (errors.postcode) errorList.push({ text: errors.postcode, href: '#postcode' })
    if (errors.trn) errorList.push({ text: errors.trn, href: '#trn' })
    return renderAddYourDetails(req, res, {
      ...fields,
      reposted: true,
      errors,
      errorList
    })
  }

  const profile = req.session.user.profile
  profile.firstName = fields.firstName.trim()
  profile.lastName = fields.lastName.trim()
  profile.usedPreviousLastName = fields.usedPreviousLastName
  profile.previousNames = fields.previousNames
  const phoneValue = (fields.phoneNumber || '').trim()
  if (phoneValue) {
    profile.phoneNumber = phoneValue
  } else {
    delete profile.phoneNumber
  }
  setTrn(profile, fields.trn)
  profile.trnProvided = !!getTrn(profile)
  const postcodeValue = (fields.postcode || '').trim()
  if (postcodeValue) {
    profile.postcode = normalisePostcode(postcodeValue)
    profile.postcodeProvided = true
  } else {
    delete profile.postcode
    profile.postcodeProvided = false
  }
  delete profile.townOrPostcode
  profile.profileCaptureComplete = true

  req.session.data.personalDetailsCaptureComplete = true

  // If return URL was the external advert placeholder, send users back to the job details page
  const afterCapture = normalizeReturnUrl(req.session.data.afterProfileCaptureReturnUrl)
  if (afterCapture && afterCapture.indexOf('/jobs/external-advert') === 0) {
    const jobIdMatch = afterCapture.match(/[?&]job=([^&]+)/)
    if (jobIdMatch && jobIdMatch[1]) {
      req.session.data.afterProfileCaptureReturnUrl = '/jobs/' + decodeURIComponent(jobIdMatch[1])
    }
  }

  return redirectAfterProfileCapture(req, res)
}

function renderAddYourDetails2 (req, res, options) {
  const profile = (req.session.user && req.session.user.profile) || {}
  resolveLocationOnProfile(profile)
  const dob = profile.dateOfBirth || {}
  const reposted = options.reposted === true
  res.render('account/add-your-details-2', {
    firstName: reposted && options.firstName != null ? options.firstName : '',
    lastName: reposted && options.lastName != null ? options.lastName : '',
    dateOfBirthDay: options.dateOfBirthDay != null ? options.dateOfBirthDay : dob.day,
    dateOfBirthMonth: options.dateOfBirthMonth != null ? options.dateOfBirthMonth : dob.month,
    dateOfBirthYear: options.dateOfBirthYear != null ? options.dateOfBirthYear : dob.year,
    trn: reposted && options.trn != null ? options.trn : '',
    town: options.town != null ? options.town : profile.town,
    postcode: options.postcode != null ? options.postcode : profile.postcode,
    errors: options.errors || {},
    errorList: options.errorList || [],
    englandTownsJson
  })
}

function renderAddYourDetails3 (req, res, options) {
  const profile = (req.session.user && req.session.user.profile) || {}
  resolveLocationOnProfile(profile)
  const dob = profile.dateOfBirth || {}
  const reposted = options.reposted === true
  res.render('account/add-your-details-3', {
    firstName: reposted && options.firstName != null ? options.firstName : '',
    lastName: reposted && options.lastName != null ? options.lastName : '',
    dateOfBirthDay: options.dateOfBirthDay != null ? options.dateOfBirthDay : dob.day,
    dateOfBirthMonth: options.dateOfBirthMonth != null ? options.dateOfBirthMonth : dob.month,
    dateOfBirthYear: options.dateOfBirthYear != null ? options.dateOfBirthYear : dob.year,
    trn: reposted && options.trn != null ? options.trn : '',
    town: options.town != null ? options.town : profile.town,
    postcode: options.postcode != null ? options.postcode : profile.postcode,
    errors: options.errors || {},
    errorList: options.errorList || [],
    englandTownsJson
  })
}

function handleAddYourDetailsTrnPost (req, res, renderPage) {
  if (req.body.skip === 'true') {
    const profile = req.session.user.profile
    applyDemoPersonalDetails(profile)
    profile.profileCaptureComplete = true
    req.session.data.personalDetailsCaptureComplete = true
    return redirectAfterProfileCapture(req, res)
  }

  const fields = {
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    dateOfBirthDay: req.body['dateOfBirth-day'],
    dateOfBirthMonth: req.body['dateOfBirth-month'],
    dateOfBirthYear: req.body['dateOfBirth-year'],
    trn: req.body.trn,
    town: req.body.town,
    postcode: req.body.postcode
  }

  const { errors, dateOfBirth } = validateJobseekerProfileCaptureV2(fields)
  if (Object.keys(errors).length) {
    return renderPage(req, res, {
      ...fields,
      reposted: true,
      errors,
      errorList: jobseekerProfileCaptureV2ErrorSummaryList(errors)
    })
  }

  const profile = req.session.user.profile
  profile.firstName = fields.firstName.trim()
  profile.lastName = fields.lastName.trim()
  profile.dateOfBirth = dateOfBirth
  setTrn(profile, fields.trn)
  profile.trnProvided = !!getTrn(profile)
  const townValue = (fields.town || '').trim()
  if (townValue) {
    profile.town = townValue
  } else {
    delete profile.town
  }
  const postcodeValue = (fields.postcode || '').trim()
  if (postcodeValue) {
    profile.postcode = normalisePostcode(postcodeValue)
    profile.postcodeProvided = true
  } else {
    delete profile.postcode
    profile.postcodeProvided = false
  }
  delete profile.townOrPostcode
  profile.profileCaptureComplete = true

  req.session.data.personalDetailsCaptureComplete = true
  return redirectAfterProfileCapture(req, res)
}

function handleAddYourDetails2Post (req, res) {
  return handleAddYourDetailsTrnPost(req, res, renderAddYourDetails2)
}

function handleAddYourDetails3Post (req, res) {
  return handleAddYourDetailsTrnPost(req, res, renderAddYourDetails3)
}

function redirectAfterProfileCapture (req, res) {
  req.session.data.addYourDetailsCompleted = true
  const afterCapture = normalizeReturnUrl(req.session.data.afterProfileCaptureReturnUrl)
  if (afterCapture) {
    delete req.session.data.afterProfileCaptureReturnUrl
    return res.redirect(afterCapture)
  }
  return res.redirect('/account/personal-details')
}

function needsFirstLoginAddYourDetails (req) {
  return req.session.data.addYourDetailsCompleted !== true
}
const {
  captureSignInReturnUrl,
  normalizeReturnUrl,
  resolveSignInReturnUrl,
  jobseekerSignInHref,
  oneLoginStartHref
} = require('../lib/return-url')
const {
  CASE_INTERSTITIAL,
  acceptProfilesRetirement,
  redirectAfterJobseekerSignIn
} = require('../lib/profiles-retirement')

module.exports = router => {

  router.use((req, res, next) => {
    res.locals.englandTownsJson = englandTownsJson
    next()
  })

  router.get('/account/sign-in/hiring-staff', (req, res) => {
    res.render('account/sign-in-hiring-staff')
  })

  const jobseekerSignInContextByFrom = {
    savejob: 'You need to sign in to save this job.',
    applyjob: 'You need to sign in to apply for this job.',
    savealert: 'You need to sign in to create a job alert.'
  }

  router.get('/account/sign-in/jobseeker', (req, res) => {
    delete req.session.data.jobseekerProfileCaptureRequired
    const returnUrl = captureSignInReturnUrl(req)
    const from = typeof req.query.from === 'string' ? req.query.from.trim() : ''
    const signInContextMessage = jobseekerSignInContextByFrom[from] || null
    res.render('account/sign-in-jobseeker', {
      returnUrl,
      oneLoginStartHref: oneLoginStartHref(returnUrl),
      signInFrom: from,
      signInContextMessage
    })
  })

  router.get('/account/sign-in', (req, res) => {
    if (Object.prototype.hasOwnProperty.call(req.query, 'new-user')) {
      captureSignInReturnUrl(req)
      ensurePrototypeSignedIn(req)
      delete req.session.data.jobseekerProfileCaptureRequired

      // Explicit capture demos for the prototypes index only
      if (req.query.capture === '2' || req.query.capture === '3') {
        const returnUrl = normalizeReturnUrl(req.query.returnUrl)
        if (returnUrl) {
          req.session.data.afterProfileCaptureReturnUrl = returnUrl
        }
        return res.redirect(
          req.query.capture === '2'
            ? '/account/add-your-details-2'
            : '/account/add-your-details-3'
        )
      }

      ensureJobseekerAlerts(req.session)

      if (needsFirstLoginAddYourDetails(req)) {
        const returnUrl = normalizeReturnUrl(req.query.returnUrl) ||
          normalizeReturnUrl(req.session.data.signInReturnUrl)
        if (returnUrl) {
          req.session.data.afterProfileCaptureReturnUrl = returnUrl
        }
        delete req.session.data.signInReturnUrl
        if (!req.session.user.profile) req.session.user.profile = {}
        req.session.user.profile.profileCaptureComplete = false
        return res.redirect('/account/add-your-details')
      }

      seedJobseekerSignInProfile(req.session.user)
      const returnUrl = resolveSignInReturnUrl(req, req.query.returnUrl)
      return redirectAfterJobseekerSignIn(req, res, returnUrl || '/jobseekers/account')
    }

    const returnUrl = captureSignInReturnUrl(req)
    var options = users.map(user => {
      return {
        text: user.emailAddress,
        value: user.emailAddress,
        hint: {
          text: user.profile.status ? 'Profile: ' + user.profile.status : ''
        }
      }
    })
    res.render('account/sign-in', {
      returnUrl,
      jobseekerSignInHref: jobseekerSignInHref(returnUrl),
      options
    })
  })

  router.get('/account/sign-in-as-profile', (req, res) => {
    res.render('account/sign-in-as-profile', {
      users
    })
  })

  function isJobseekerSignedIn (req) {
    return !!(req.session.data && req.session.data.signedIn === true)
  }

  function jobAlertSignInHref (returnUrl) {
    const params = new URLSearchParams({ from: 'savealert' })
    if (returnUrl) {
      params.set('returnUrl', returnUrl)
    }
    return '/account/sign-in/jobseeker?' + params.toString()
  }

  router.get('/jobalerts/jobalert', (req, res) => {
    let jobAlertForm = {}
    let editingAlertId = null

    if (req.query.alertId) {
      if (!isJobseekerSignedIn(req)) {
        const returnUrl = '/jobalerts/jobalert?alertId=' + encodeURIComponent(req.query.alertId)
        return res.redirect(jobAlertSignInHref(returnUrl))
      }
      ensureSignedInJobseeker(req, users)
      const alert = findAlert(req.session, req.query.alertId)
      const editForm = getAlertEditForm(alert)
      if (alert && editForm) {
        jobAlertForm = editForm
        editingAlertId = alert.id
      }
    }

    const user = isJobseekerSignedIn(req) ? req.session.user : null
    if (!jobAlertForm.email && user && user.emailAddress) {
      jobAlertForm = { ...jobAlertForm, email: user.emailAddress }
    }

    res.render('account/jobalerts/jobalert', {
      users,
      jobAlertForm,
      editingAlertId
    })
  })

  router.post('/jobalerts/jobalert', (req, res) => {
    if (!isJobseekerSignedIn(req)) {
      return res.redirect(jobAlertSignInHref('/jobalerts/jobalert'))
    }
    ensureSignedInJobseeker(req, users)
    const alertId = req.body.alertId
    if (alertId && updateAlertFromForm(req.session, alertId, req.body)) {
      req.session.data.jobAlertUpdated = true
    } else {
      addJobAlertFromForm(req.session, req.body)
      req.session.data.jobAlertCreated = true
    }
    res.redirect('/jobseekers/subscriptions')
  })

  router.get('/jobalerts/jobalert_new_banner', (req, res) => {
    res.render('account/jobalerts/jobalert_new_banner', {
      users
    })
  })

  router.get('/jobalerts/jobalert_dynamic', (req, res) => {
    res.render('account/jobalerts/jobalert_dynamic', {
      users
    })
  })

  router.get('/jobalerts/jobalert_itt', (req, res) => {
    res.render('account/jobalerts/jobalert_itt', {
      users
    })
  })

  router.get('/jobalerts/jobalert_itt2', (req, res) => {
    res.render('account/jobalerts/jobalert_itt2', {
      users
    })
  })

  router.post('/jobalerts/question', (req, res) => {

    var choice = req.session.data['roletype']

    if (choice == "teaching"){
      res.redirect('/jobalerts/teaching')
    } else {
      res.redirect('/jobalerts/support')
    }
  })

  router.get('/account/profiles-retirement-notice', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker?returnUrl=' + encodeURIComponent('/account/profiles-retirement-notice'))
    }
    if (!req.session.data) req.session.data = {}
    req.session.data.profilesCommsCase = CASE_INTERSTITIAL
    const returnUrl = normalizeReturnUrl(req.query.returnUrl) || '/jobseekers/account'
    res.render('account/profiles-retirement-notice', {
      returnUrl,
      agreed: false
    })
  })

  router.post('/account/profiles-retirement-notice', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    if (!req.session.data) req.session.data = {}
    req.session.data.profilesCommsCase = CASE_INTERSTITIAL

    const returnUrl = normalizeReturnUrl(req.body.returnUrl) || '/jobseekers/account'
    const agreed = req.body.profilesRetirementTerms === 'agreed' ||
      (Array.isArray(req.body.profilesRetirementTerms) && req.body.profilesRetirementTerms.includes('agreed'))

    if (!agreed) {
      return res.render('account/profiles-retirement-notice', {
        returnUrl,
        agreed: false,
        errorMessage: {
          text: 'Select that you agree to the Teaching Vacancies terms and conditions'
        },
        errorSummary: {
          titleText: 'There is a problem',
          errorList: [
            {
              text: 'Select that you agree to the Teaching Vacancies terms and conditions',
              href: '#profilesRetirementTerms-agreed'
            }
          ]
        }
      })
    }

    acceptProfilesRetirement(req)
    return res.redirect(returnUrl)
  })

  router.post('/account/sign-in', (req, res) => {
    if(req.body.emailAddress) {
      res.locals.user = req.session.user = users.find(user => user.emailAddress == req.body.emailAddress)
    } else {
      res.locals.user = req.session.user = findQuickApplyDemoUser()
    }
    req.session.data.signedIn = true
    if (!req.session.user.profile) req.session.user.profile = {}

    delete req.session.data.jobseekerProfileCaptureRequired
    seedJobseekerSignInProfile(req.session.user)
    ensureJobseekerAlerts(req.session)

    const returnUrl = resolveSignInReturnUrl(req, req.body.returnUrl)
    if (returnUrl) {
      return redirectAfterJobseekerSignIn(req, res, returnUrl)
    } else if (req.session.user.profile.previousApplication == 'Yes') {
      return redirectAfterJobseekerSignIn(req, res, '/account/new/confirmation')
    } else {
      return redirectAfterJobseekerSignIn(req, res, '/jobseekers/account')
    }
  })

  router.get('/account/add-your-details', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    const returnUrl = normalizeReturnUrl(req.query.returnUrl)
    if (returnUrl) {
      req.session.data.afterProfileCaptureReturnUrl = returnUrl
    }
    const profile = req.session.user.profile
    if (profile) {
      const missingName = !(profile.firstName || '').trim() || !(profile.lastName || '').trim()
      if (missingName) {
        profile.profileCaptureComplete = false
      }
    }
    if (profile && !profile.profileCaptureComplete) {
      delete profile.firstName
      delete profile.lastName
      if (!previousNamesHaveBeenProvided(profile)) {
        delete profile.usedPreviousLastName
        delete profile.previousNames
      }
      delete profile.phoneNumber
      delete profile.trn
      delete profile.TRN
      delete profile.postcode
      delete profile.townOrPostcode
    }
    renderAddYourDetails(req, res, {})
  })

  router.post('/account/add-your-details', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)

    return handleAddYourDetailsWithoutDobPost(req, res)
  })

  router.get('/account/change-your-details', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    renderChangeYourDetails(req, res, {
      returnTo: req.query.returnTo
    })
  })

  router.post('/account/change-your-details', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    return handleChangeYourDetailsPost(req, res)
  })

  router.get('/account/add-your-details-2', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    const profile = req.session.user.profile
    if (profile && !profile.profileCaptureComplete) {
      delete profile.firstName
      delete profile.lastName
    }
    renderAddYourDetails2(req, res, {})
  })

  router.post('/account/add-your-details-2', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    return handleAddYourDetails2Post(req, res)
  })

  router.get('/account/add-your-details-3', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    const profile = req.session.user.profile
    if (profile && !profile.profileCaptureComplete) {
      delete profile.firstName
      delete profile.lastName
    }
    renderAddYourDetails3(req, res, {})
  })

  router.post('/account/add-your-details-3', (req, res) => {
    if (!req.session.data.signedIn) {
      return res.redirect('/account/sign-in/jobseeker')
    }
    ensurePrototypeSignedIn(req)
    return handleAddYourDetails3Post(req, res)
  })

  router.get('/account', (req, res) => {
    res.redirect('/jobseekers/account')
  })

  router.get('/account/your-account', (req, res) => {
    ensureSignedInJobseeker(req, users)
    res.render('account/index', {
      user: req.session.user
    })
  })

  router.get('/account/personal-details', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const nameUpdated = req.session.data.personalDetailsNameUpdated === true
    const trnUpdated = req.session.data.personalDetailsTrnUpdated === true
    const dateOfBirthUpdated = req.session.data.personalDetailsDateOfBirthUpdated === true
    const niUpdated = req.session.data.personalDetailsNiUpdated === true
    const townOrPostcodeUpdated = req.session.data.personalDetailsTownOrPostcodeUpdated === true
    const phoneUpdated = req.session.data.personalDetailsPhoneUpdated === true
    const previousNamesUpdated = req.session.data.personalDetailsPreviousNamesUpdated === true
    const captureComplete = req.session.data.personalDetailsCaptureComplete === true
    delete req.session.data.personalDetailsNameUpdated
    delete req.session.data.personalDetailsTrnUpdated
    delete req.session.data.personalDetailsDateOfBirthUpdated
    delete req.session.data.personalDetailsNiUpdated
    delete req.session.data.personalDetailsTownOrPostcodeUpdated
    delete req.session.data.personalDetailsPhoneUpdated
    delete req.session.data.personalDetailsPreviousNamesUpdated
    delete req.session.data.personalDetailsCaptureComplete
    const profile = req.session.user && req.session.user.profile
    if (profile) {
      resolveLocationOnProfile(profile)
      // Optional fields default to Not provided until the user sets them
      if (!profile.trnProvided) {
        delete profile.trn
        delete profile.TRN
      }
      if (!profile.postcodeProvided) {
        delete profile.postcode
      }
    }
    res.render('account/personal-details/index', {
      user: req.session.user,
      nameUpdated,
      trnUpdated,
      dateOfBirthUpdated,
      niUpdated,
      townOrPostcodeUpdated,
      phoneUpdated,
      previousNamesUpdated,
      captureComplete,
      previousNamesDisplay: formatPreviousNamesForDisplay(profile),
      previousNamesEditHref: previousNamesEditHref(profile),
      trnDisplay: formatTrnForDisplay(profile),
      dateOfBirthDisplay: formatDateOfBirthForDisplay(profile),
      niDisplay: formatNiForDisplay(profile),
      townDisplay: formatTownForDisplay(profile),
      postcodeDisplay: formatPostcodeForDisplay(profile)
    })
  })

  router.get('/account/personal-details/previous-names', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const profile = req.session.user.profile || {}
    const returnTo = safeReturnTo(req.query.returnTo)
    const previousNamesV2 = isPreviousNamesV2(req)
    res.render('account/personal-details/previous-names', {
      user: req.session.user,
      usedPreviousLastName: previousNamesV2 ? 'Yes' : (profile.usedPreviousLastName || ''),
      previousNames: profile.previousNames || '',
      returnTo,
      previousNamesV2,
      formAction: previousNamesFormAction(previousNamesV2),
      errors: {}
    })
  })

  router.post('/account/personal-details/previous-names', (req, res) => {
    if (!req.session.user) {
      return res.redirect('/account/sign-in')
    }
    const returnTo = safeReturnTo(req.body.returnTo)
    const previousNamesV2 = isPreviousNamesV2(req)
    const fields = normalisePreviousLastNameFields(
      previousNamesV2 ? 'Yes' : req.body.usedPreviousLastName,
      req.body.previousNames
    )
    const errors = validatePreviousLastName(fields.usedPreviousLastName, fields.previousNames)
    if (Object.keys(errors).length) {
      return res.render('account/personal-details/previous-names', {
        user: req.session.user,
        usedPreviousLastName: fields.usedPreviousLastName,
        previousNames: fields.previousNames,
        returnTo,
        previousNamesV2,
        formAction: previousNamesFormAction(previousNamesV2),
        errors,
        errorList: previousLastNameErrorSummaryList(errors)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    req.session.user.profile.usedPreviousLastName = fields.usedPreviousLastName
    req.session.user.profile.previousNames = fields.previousNames
    req.session.data.personalDetailsPreviousNamesUpdated = true
    return redirectAfterPersonalDetailsSave(req, res)
  })

  router.get('/account/personal-details/name', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const profile = req.session.user.profile || {}
    const returnTo = safeReturnTo(req.query.returnTo)
    res.render('account/personal-details/name', {
      user: req.session.user,
      firstName: profile.firstName,
      lastName: profile.lastName,
      returnTo,
      errors: {}
    })
  })

  router.post('/account/personal-details/name', (req, res) => {
    if (!req.session.user) {
      return res.redirect('/account/sign-in')
    }
    const returnTo = safeReturnTo(req.body.returnTo)
    const firstName = (req.body.firstName || '').trim()
    const lastName = (req.body.lastName || '').trim()
    const errors = validateName(firstName, lastName)
    if (Object.keys(errors).length) {
      return res.render('account/personal-details/name', {
        user: req.session.user,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        returnTo,
        errors,
        errorList: nameErrorSummaryList(errors)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    req.session.user.profile.firstName = firstName
    req.session.user.profile.lastName = lastName
    req.session.data.personalDetailsNameUpdated = true
    return redirectAfterPersonalDetailsSave(req, res)
  })

  router.get('/account/personal-details/trn', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const returnTo = safeReturnTo(req.query.returnTo)
    res.render('account/personal-details/trn', {
      user: req.session.user,
      trnValue: getTrn(req.session.user.profile),
      returnTo,
      errors: {},
      errorList: []
    })
  })

  router.post('/account/personal-details/trn', (req, res) => {
    if (!req.session.user) {
      return res.redirect('/account/sign-in')
    }
    const returnTo = safeReturnTo(req.body.returnTo)
    const trnValue = (req.body.trn || '').trim()
    const trnError = validateTrn(trnValue)
    if (trnError) {
      return res.render('account/personal-details/trn', {
        user: req.session.user,
        trnValue: req.body.trn,
        returnTo,
        errors: { trn: trnError },
        errorList: trnErrorSummaryList(trnError)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    setTrn(req.session.user.profile, trnValue)
    req.session.user.profile.trnProvided = !!getTrn(req.session.user.profile)
    req.session.data.personalDetailsTrnUpdated = true
    return redirectAfterPersonalDetailsSave(req, res)
  })

  router.get('/account/personal-details/phone-number', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const profile = req.session.user.profile || {}
    const returnTo = safeReturnTo(req.query.returnTo)
    res.render('account/personal-details/phone-number', {
      user: req.session.user,
      phoneNumber: profile.phoneNumber || '',
      returnTo,
      errors: {},
      errorList: []
    })
  })

  router.post('/account/personal-details/phone-number', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const returnTo = safeReturnTo(req.body.returnTo)
    const phoneNumber = (req.body.phoneNumber || '').trim()
    const phoneError = validatePhoneNumber(phoneNumber)
    if (phoneError) {
      return res.render('account/personal-details/phone-number', {
        user: req.session.user,
        phoneNumber: req.body.phoneNumber,
        returnTo,
        errors: { phoneNumber: phoneError },
        errorList: phoneNumberErrorSummaryList(phoneError)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    req.session.user.profile.phoneNumber = phoneNumber
    req.session.data.personalDetailsPhoneUpdated = true
    return redirectAfterPersonalDetailsSave(req, res)
  })

  router.get('/account/personal-details/date-of-birth', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const dob = (req.session.user.profile && req.session.user.profile.dateOfBirth) || {}
    res.render('account/personal-details/date-of-birth', {
      user: req.session.user,
      dateOfBirthDay: dob.day,
      dateOfBirthMonth: dob.month,
      dateOfBirthYear: dob.year,
      errors: {},
      errorList: []
    })
  })

  router.post('/account/personal-details/date-of-birth', (req, res) => {
    if (!req.session.user) {
      return res.redirect('/account/sign-in')
    }
    const dobResult = validateDateOfBirth(
      req.body['dateOfBirth-day'],
      req.body['dateOfBirth-month'],
      req.body['dateOfBirth-year']
    )
    if (Object.keys(dobResult.errors).length) {
      return res.render('account/personal-details/date-of-birth', {
        user: req.session.user,
        dateOfBirthDay: req.body['dateOfBirth-day'],
        dateOfBirthMonth: req.body['dateOfBirth-month'],
        dateOfBirthYear: req.body['dateOfBirth-year'],
        errors: dobResult.errors,
        errorList: dateOfBirthErrorSummaryList(dobResult.errors)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    req.session.user.profile.dateOfBirth = dobResult.dateOfBirth
    req.session.data.personalDetailsDateOfBirthUpdated = true
    res.redirect('/account/personal-details')
  })

  router.get('/account/personal-details/national-insurance-number', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const profile = req.session.user.profile || {}
    res.render('account/personal-details/national-insurance-number', {
      user: req.session.user,
      nationalInsuranceNumber: profile.nationalInsuranceNumber,
      errors: {},
      errorList: []
    })
  })

  router.post('/account/personal-details/national-insurance-number', (req, res) => {
    if (!req.session.user) {
      return res.redirect('/account/sign-in')
    }
    const niError = validateNationalInsuranceNumber(req.body.nationalInsuranceNumber)
    if (niError) {
      return res.render('account/personal-details/national-insurance-number', {
        user: req.session.user,
        nationalInsuranceNumber: req.body.nationalInsuranceNumber,
        errors: { nationalInsuranceNumber: niError },
        errorList: niErrorSummaryList(niError)
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    req.session.user.profile.nationalInsuranceNumber = normaliseNiNumber(req.body.nationalInsuranceNumber)
    req.session.data.personalDetailsNiUpdated = true
    res.redirect('/account/personal-details')
  })

  router.get('/account/personal-details/town-or-postcode', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const profile = req.session.user.profile || {}
    resolveLocationOnProfile(profile)
    const returnTo = safeReturnTo(req.query.returnTo)
    res.render('account/personal-details/town-or-postcode', {
      user: req.session.user,
      postcode: profile.postcode,
      returnTo,
      errors: {},
      errorList: []
    })
  })

  router.post('/account/personal-details/town-or-postcode', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const returnTo = safeReturnTo(req.body.returnTo)
    const postcodeError = validatePostcodeRequired(req.body.postcode)
    if (postcodeError) {
      return res.render('account/personal-details/town-or-postcode', {
        user: req.session.user,
        postcode: req.body.postcode,
        returnTo,
        errors: { postcode: postcodeError },
        errorList: [{ text: postcodeError, href: '#postcode' }]
      })
    }
    if (!req.session.user.profile) req.session.user.profile = {}
    delete req.session.user.profile.town
    const postcodeValue = (req.body.postcode || '').trim()
    if (postcodeValue) {
      req.session.user.profile.postcode = normalisePostcode(postcodeValue)
      req.session.user.profile.postcodeProvided = true
    } else {
      delete req.session.user.profile.postcode
      req.session.user.profile.postcodeProvided = false
    }
    delete req.session.user.profile.townOrPostcode
    req.session.data.personalDetailsTownOrPostcodeUpdated = true
    return redirectAfterPersonalDetailsSave(req, res)
  })

  router.get('/account/sign-out', (req, res) => {
    res.locals.user = req.session.user = null
    req.session.data.signedIn = false
    res.redirect('/home')
  })

  router.post('/account/new', (req, res) => {
    res.locals.user = req.session.user = {
      emailAddress: req.body.emailAddress,
      password: req.body.password,
      profile: {
        locations: {},
        qualifications: {},
        workHistory: {},
        hiddenPlaces: {}
      }
    }

    res.redirect('/account/new/create')
  })

  router.get('/account/type', (req, res) => {

    res.render('account/account-type', {
      user: req.session.user
    })
  })

  router.post('/account/type', (req, res) => {

    req.session.user.accountType = req.session.data['accountType']
    
    res.redirect('/account/your-account')
  })

  router.get('/account/new/confirmation', (req, res) => {

    res.render('account/new/confirmation', {
      user: req.session.user
    })
  })

  router.post('/account/new/confirmation', (req, res) => {

    req.session.user.accountType = req.session.data['accountType']
    
    res.redirect('/account/new/confirmation2')
  })

  router.get('/account/new/marketing', (req, res) => {

    res.render('account/new/marketing', {
      user: req.session.user
    })
  })

  router.post('/account/new/marketing', (req, res) => {

    req.session.user.marketingPreferences = req.session.data['marketingPreferences']
    
    res.redirect('/account/new/confirmation2')
  })

  router.get('/account/marketing', (req, res) => {

    res.render('account/marketing', {
      user: req.session.user
    })
  })

  router.post('/account/marketing', (req, res) => {

    req.session.user.marketingPreferences = req.session.data['marketingPreferences']
    
    res.redirect('/account/your-account')
  })

  router.get('/account/new/confirmation2', (req, res) => {

    res.render('account/new/confirmation2', {
      user: req.session.user
    })
  })


  router.post('/account/new/confirmation2', (req, res) => {
    req.session.data.signedIn = true
    importGuestAlertOnRegister(req.session)

    var previousApplication = req.session.user.profile.previousApplication

    if (previousApplication == "Yes"){
      req.flash('success', 'You have recently submitted a job application, so some of your details have been imported into your profile.')
    }

    req.session.data.jobAlertsImported = true
    res.redirect('/jobseekers/subscriptions')

  })

  router.get('/account/new/activate', (req, res) => {

    res.render('account/new/activate', {
      user: req.session.user
    })
  })

  router.post('/account/new/activate', (req, res) => {

    req.flash('success', 'We have just sent you an email with a link to activate your Teaching Vacancies account.')
   
    res.redirect('/account/new/activate')
  })

  router.get('/account/new/expired', (req, res) => {

    res.render('account/new/expired', {
      user: req.session.user
    })
  })
  

  router.post('/account/new/expired', (req, res) => {

    req.flash('success', 'We have just sent you an email with a link to activate your Teaching Vacancies account.')
   
    res.redirect('/account/new/expired')
  })


  router.get('/account/delete-account', (req, res) => {

    res.render('account/delete-account', {
      user: req.session.user
    })
  })

  router.get('/account/delete-account-confirmation', (req, res) => {

    res.render('account/delete-account-confirmation', {
      user: req.session.user
    })
  })

  router.post('/account/delete-account', (req, res) => {
    req.flash('success', 'Your account has been closed. If you want to reactivate your account at any point, you can just sign back in with your email address.')
    res.redirect('/home')
  })

  router.post('/account/delete-account-confirmation', (req, res) => {

    req.flash('success', 'Your account has been deleted. To create new job alerts and apply for jobs through Teaching Vacancies, you can <a href="#">create a new jobseeker account</a>.')
  
    res.redirect('/')

  })


}
