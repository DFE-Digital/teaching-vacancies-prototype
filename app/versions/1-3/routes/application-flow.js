const {
  SECTIONS,
  isFurtherEducationJob,
  validateApplicationForSubmit,
  canSubmitApplication
} = require('../lib/quick-apply-fe')
const {
  getTrn,
  formatTrnForDisplay,
  resolveLocationOnProfile,
  validatePreviousLastName,
  previousLastNameErrorSummaryList,
  normalisePreviousLastNameFields
} = require('../lib/personal-details')

function asArray (value) {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function nextId (prefix) {
  return prefix + '-' + Date.now().toString(36)
}

function personalDetailsFromProfile (user) {
  const profile = (user && user.profile) || {}
  resolveLocationOnProfile(profile)
  return {
    firstName: (profile.firstName || '').trim(),
    lastName: (profile.lastName || '').trim(),
    phone: (profile.phoneNumber || '').trim(),
    email: (user && user.emailAddress) || '',
    trn: getTrn(profile)
  }
}

function previousNamesFromProfile (profile) {
  if (!profile) {
    return { usedPreviousLastName: '', previousNames: '' }
  }
  const previousNames = (profile.previousNames || '').trim()
  let usedPreviousLastName = (profile.usedPreviousLastName || '').trim()
  if (!usedPreviousLastName && previousNames) {
    usedPreviousLastName = 'Yes'
  }
  return { usedPreviousLastName, previousNames }
}

function prefillPreviousNamesOnApplication (application, user) {
  const profile = (user && user.profile) || {}
  const fromProfile = previousNamesFromProfile(profile)
  const details = application.personalDetails || {}
  if (!details.usedPreviousLastName && fromProfile.usedPreviousLastName) {
    details.usedPreviousLastName = fromProfile.usedPreviousLastName
  }
  if (!(details.previousNames || '').trim() && fromProfile.previousNames) {
    details.previousNames = fromProfile.previousNames
  }
  application.personalDetails = details
}

function writePreviousNamesToProfile (user, fields) {
  if (!user) return
  if (!user.profile) user.profile = {}
  user.profile.usedPreviousLastName = fields.usedPreviousLastName
  user.profile.previousNames = fields.previousNames
}

function syncPersonalDetailsFromProfile (application, user) {
  // Profile-owned fields only — do not overwrite application address / visa / NI / patterns.
  // Keep existing application values when the profile field is blank (imported mock seed).
  const existing = application.personalDetails || {}
  const fromProfile = personalDetailsFromProfile(user)
  application.personalDetails = Object.assign({}, existing, {
    firstName: fromProfile.firstName || existing.firstName || '',
    lastName: fromProfile.lastName || existing.lastName || '',
    phone: fromProfile.phone || existing.phone || '',
    email: fromProfile.email || existing.email || '',
    trn: fromProfile.trn || existing.trn || ''
  })
  prefillPreviousNamesOnApplication(application, user)
}

function importedPersonalDetailsSeed (user) {
  const profile = (user && user.profile) || {}
  const fromProfile = previousNamesFromProfile(profile)
  const fromUser = personalDetailsFromProfile(user)
  return Object.assign({}, fromUser, {
    // Quick Apply imported mock — Joe Bloggs when profile/sign-in fields are empty
    firstName: fromUser.firstName || 'Joe',
    lastName: fromUser.lastName || 'Bloggs',
    phone: fromUser.phone || '07123456789',
    email: fromUser.email || 'joe.bloggs@email.com',
    trn: fromUser.trn || '1234567',
    usedPreviousLastName: fromProfile.usedPreviousLastName || 'No',
    previousNames: fromProfile.previousNames || '',
    addressLine1: '42 Maple Road',
    addressLine2: '',
    town: (profile.town || '').trim() || 'London',
    county: 'Greater London',
    postcode: 'N14 6PB',
    country: 'United Kingdom',
    skilledWorker: 'No',
    nationalInsurance: 'Yes',
    niNumber: (profile.nationalInsuranceNumber || '').trim() || 'AB123456C',
    workingPatterns: ['Full time', 'Part time'],
    extraDetails: 'Available full time, or 3 days a week as a job share.',
    applicationOnlyDetailsProvided: true
  })
}

function defaultApplication (user) {
  const profile = (user && user.profile) || {}
  resolveLocationOnProfile(profile)
  return {
    submitted: false,
    statuses: {
      'personal-details': 'Imported',
      'professional-status': 'Imported',
      qualifications: 'Imported',
      training: 'Imported',
      memberships: 'Imported',
      'work-history': 'Imported',
      'personal-statement': 'Incomplete',
      references: 'Imported',
      'equal-opportunities': 'Incomplete',
      support: 'Imported',
      declarations: 'Incomplete'
    },
    personalDetails: importedPersonalDetailsSeed(user),
    professionalStatus: {
      qts: 'Yes',
      qtsYear: '2015',
      ageRange: 'Primary, key stage 1 and 2',
      induction: 'Yes'
    },
    qualifications: [
      { id: 'qual-1', type: 'Undergraduate degree', subject: 'Primary Education', organisation: 'University of London', grade: '2:1', year: 'June 2014' },
      { id: 'qual-2', type: 'A level', subject: 'English Literature', organisation: 'North London Sixth Form', grade: 'B', year: 'June 2011' },
      { id: 'qual-3', type: 'GCSE', subject: 'Mathematics', organisation: 'Southgate High School', grade: 'A', year: 'June 2009' }
    ],
    training: [
      { id: 'train-1', name: 'Safeguarding children level 2', provider: 'Local authority CPD', grade: 'Pass', date: '2023', length: '1 day' },
      { id: 'train-2', name: 'Supporting pupils with SEND', provider: 'NASEN', grade: 'Pass', date: '2022', length: '2 days' }
    ],
    memberships: [
      {
        id: 'mem-1',
        name: 'Chartered College of Teaching',
        type: 'Associate member',
        number: 'CCT-48291',
        joined: '2019',
        exam: 'No'
      }
    ],
    jobs: [
      {
        id: 'role-1',
        organisation: 'Enfield Learning Trust',
        title: 'Teaching assistant',
        subjects: 'Key stage 2',
        startMonth: '9',
        startYear: '2022',
        endMonth: '',
        endYear: '',
        current: 'yes',
        duties: 'Supported classroom learning, small groups and pupils with additional needs.',
        reason: ''
      },
      {
        id: 'role-2',
        organisation: 'Thrive Learning Center',
        title: 'SEN support assistant',
        subjects: 'Special educational needs',
        startMonth: '1',
        startYear: '2020',
        endMonth: '8',
        endYear: '2022',
        current: 'no',
        duties: 'One-to-one and small-group support for pupils with EHC plans.',
        reason: 'Moved to a teaching assistant role for broader classroom experience.'
      }
    ],
    gaps: [
      {
        id: 'gap-1',
        type: 'work',
        reason: 'Career break for caring responsibilities',
        organisation: 'Not in work',
        startMonth: 'September',
        startYear: '2018',
        endMonth: 'December',
        endYear: '2019'
      }
    ],
    personalStatement: '',
    references: [
      { id: 'ref-1', name: 'Greta Wrobel', jobTitle: 'Teacher', organisation: 'Falmouth High School', relationship: 'Line manager', email: 'greta.wrobel@education.gov.uk', phone: '020 7946 0123', current: 'Yes' },
      { id: 'ref-2', name: 'Jaymie Bechtelar', jobTitle: 'Headteacher', organisation: 'Hartmoore High', relationship: 'Previous headteacher', email: 'jaymie.bechtelar@education.gov.uk', phone: '020 7946 0456', current: 'Yes' }
    ],
    contactReferees: 'Yes',
    equalOpportunities: {},
    support: {
      needed: 'Yes',
      details: 'I need written interview questions in advance and a quiet room for assessment tasks.'
    },
    declarations: {
      safeguarding: '',
      relationship: ''
    }
  }
}

function ensureImportedMockData (application, user) {
  if (!application || !application.statuses) return application
  const seed = defaultApplication(user)

  if (application.statuses['personal-details'] === 'Imported') {
    const details = application.personalDetails || {}
    const seedDetails = importedPersonalDetailsSeed(user)
    const needsAddressSeed = !(details.addressLine1 || '').trim()
    const needsSignInSeed = !(details.firstName || '').trim() ||
      !(details.lastName || '').trim() ||
      !(details.phone || '').trim() ||
      !(details.email || '').trim() ||
      !(details.trn || '').trim()
    if (needsAddressSeed || needsSignInSeed) {
      application.personalDetails = Object.assign({}, seedDetails, details, {
        firstName: (details.firstName || '').trim() || seedDetails.firstName,
        lastName: (details.lastName || '').trim() || seedDetails.lastName,
        phone: (details.phone || '').trim() || seedDetails.phone,
        email: (details.email || '').trim() || seedDetails.email,
        trn: (details.trn || '').trim() || seedDetails.trn,
        addressLine1: (details.addressLine1 || '').trim() || seedDetails.addressLine1,
        addressLine2: (details.addressLine2 || '').trim() || seedDetails.addressLine2,
        town: (details.town || '').trim() || seedDetails.town,
        county: (details.county || '').trim() || seedDetails.county,
        postcode: (details.postcode || '').trim() || seedDetails.postcode,
        country: (details.country || '').trim() || seedDetails.country,
        skilledWorker: (details.skilledWorker || '').trim() || seedDetails.skilledWorker,
        nationalInsurance: (details.nationalInsurance || '').trim() || seedDetails.nationalInsurance,
        niNumber: (details.niNumber || '').trim() || seedDetails.niNumber,
        workingPatterns: (details.workingPatterns && details.workingPatterns.length)
          ? details.workingPatterns
          : seedDetails.workingPatterns,
        extraDetails: (details.extraDetails || '').trim() || seedDetails.extraDetails,
        usedPreviousLastName: (details.usedPreviousLastName || '').trim() || seedDetails.usedPreviousLastName,
        applicationOnlyDetailsProvided: true
      })
    }
  }

  if (application.statuses['professional-status'] === 'Imported') {
    const status = application.professionalStatus || {}
    if (!status.qts && !status.relevantQualification) {
      application.professionalStatus = Object.assign({}, seed.professionalStatus, status)
    }
  }

  if (application.statuses.qualifications === 'Imported' && !(application.qualifications || []).length) {
    application.qualifications = seed.qualifications
  }

  if (application.statuses.training === 'Imported' && !(application.training || []).length) {
    application.training = seed.training
  }

  if (application.statuses.memberships === 'Imported') {
    const memberships = application.memberships || []
    const onlyPlaceholder = memberships.length === 1 && (memberships[0].name || '').toLowerCase() === 'test'
    if (!memberships.length || onlyPlaceholder) {
      application.memberships = seed.memberships
    }
  }

  if (application.statuses['work-history'] === 'Imported' && !(application.jobs || []).length) {
    application.jobs = seed.jobs
    application.gaps = seed.gaps
  }

  if (application.statuses.references === 'Imported' && !(application.references || []).length) {
    application.references = seed.references
    if (!application.contactReferees) application.contactReferees = seed.contactReferees
  }

  if (application.statuses.support === 'Imported') {
    const support = application.support || {}
    if (!support.needed) {
      application.support = Object.assign({}, seed.support)
    } else if ((support.details || '').indexOf('Omnis praesentium') !== -1) {
      application.support.details = seed.support.details
    }
  }

  return application
}

function getJob (req) {
  const jobs = req.session.data.jobs || []
  return jobs.find(item => String(item.id) === String(req.params.id))
}

function getApplication (req, jobId) {
  if (!req.session.data.applications) req.session.data.applications = {}
  if (req.session.data.deletedApplications) {
    delete req.session.data.deletedApplications[jobId]
  }
  if (!req.session.data.applications[jobId]) {
    req.session.data.applications[jobId] = defaultApplication(req.session.user)
  }
  const application = req.session.data.applications[jobId]
  Object.keys(application.statuses || {}).forEach((key) => {
    if (application.statuses[key] === 'Needs review') {
      application.statuses[key] = 'Imported'
    }
  })
  ensureImportedMockData(application, req.session.user)
  return application
}

function renderApply (req, res, template, extra) {
  const job = getJob(req)
  if (!job) {
    return res.status(404).render('apply/start', { job: null })
  }
  const application = getApplication(req, String(job.id))
  const isFeJob = isFurtherEducationJob(job)
  res.render(template, Object.assign({
    job,
    application,
    isFeJob,
    canSubmitApplication: canSubmitApplication(application),
    sections: SECTIONS.map(section => ({
      id: section.id,
      text: section.text,
      status: application.statuses[section.id]
    }))
  }, extra))
}

function setStatus (application, key, completed) {
  application.statuses[key] = completed === 'yes' ? 'Completed' : 'Incomplete'
}

function taskListPath (id) {
  return '/jobs/' + id + '/apply/task-list'
}

function findItem (list, id) {
  return (list || []).find(item => item.id === id) || {}
}

module.exports = function (router) {
  router.get('/jobs/:id/apply', (req, res) => {
    const jobId = String(req.params.id)
    if (!req.session.data.signedIn) {
      const params = new URLSearchParams({
        from: 'applyjob',
        returnUrl: `/jobs/${jobId}/apply`
      })
      return res.redirect('/account/sign-in/jobseeker?' + params.toString())
    }

    const profile = (req.session.user && req.session.user.profile) || {}
    const hasFirstName = !!(profile.firstName || '').trim()
    const hasLastName = !!(profile.lastName || '').trim()
    if (!hasFirstName || !hasLastName) {
      if (!req.session.user.profile) req.session.user.profile = {}
      req.session.user.profile.profileCaptureComplete = false
      req.session.data.afterProfileCaptureReturnUrl = `/jobs/${jobId}/apply`
      return res.redirect('/account/add-your-details')
    }

    const job = getJob(req)
    res.render('apply/start', {
      job,
      isFeJob: isFurtherEducationJob(job)
    })
  })

  router.post('/jobs/:id/apply', (req, res) => {
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/task-list', (req, res) => {
    renderApply(req, res, 'apply/task-list')
  })

  router.get('/jobs/:id/apply/delete', (req, res) => {
    const jobId = String(req.params.id)
    if (!req.session.data.deletedApplications) req.session.data.deletedApplications = {}
    req.session.data.deletedApplications[jobId] = true
    if (req.session.data.applications) delete req.session.data.applications[jobId]
    res.redirect('/jobseekers/job_applications')
  })

  router.get('/jobs/:id/apply/personal-details', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    syncPersonalDetailsFromProfile(application, req.session.user)
    const profile = (req.session.user && req.session.user.profile) || {}
    const details = application.personalDetails || {}
    const fullName = [details.firstName, details.lastName].filter(Boolean).join(' ').trim()
    const trnFromProfile = formatTrnForDisplay(profile)
    renderApply(req, res, 'apply/flow/personal-details', {
      fullName: fullName || '—',
      trnDisplay: trnFromProfile !== 'Not provided'
        ? trnFromProfile
        : (formatTrnForDisplay({ trn: details.trn }) || 'Not provided'),
      phoneDisplay: details.phone || 'Not provided',
      emailDisplay: details.email || '—'
    })
  })

  router.post('/jobs/:id/apply/personal-details', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    syncPersonalDetailsFromProfile(application, req.session.user)
    const previousFields = normalisePreviousLastNameFields(
      req.body.usedPreviousLastName,
      req.body.previousNames
    )
    const previousErrors = validatePreviousLastName(
      previousFields.usedPreviousLastName,
      previousFields.previousNames
    )
    if (Object.keys(previousErrors).length) {
      const profile = (req.session.user && req.session.user.profile) || {}
      const details = Object.assign({}, application.personalDetails, previousFields, {
        addressLine1: req.body.addressLine1 || '',
        addressLine2: req.body.addressLine2 || '',
        town: req.body.town || '',
        county: req.body.county || '',
        postcode: req.body.postcode || '',
        country: req.body.country || '',
        skilledWorker: req.body.skilledWorker || '',
        nationalInsurance: req.body.nationalInsurance || '',
        niNumber: req.body.niNumber || '',
        workingPatterns: asArray(req.body.workingPatterns),
        extraDetails: req.body.extraDetails || ''
      })
      application.personalDetails = details
      const fullName = [details.firstName, details.lastName].filter(Boolean).join(' ').trim()
      const trnFromProfile = formatTrnForDisplay(profile)
      return renderApply(req, res, 'apply/flow/personal-details', {
        fullName: fullName || '—',
        trnDisplay: trnFromProfile !== 'Not provided'
          ? trnFromProfile
          : (formatTrnForDisplay({ trn: details.trn }) || 'Not provided'),
        phoneDisplay: details.phone || 'Not provided',
        emailDisplay: details.email || '—',
        previousNamesErrors: previousErrors,
        previousNamesErrorList: previousLastNameErrorSummaryList(previousErrors)
      })
    }
    application.personalDetails = Object.assign({}, application.personalDetails, previousFields, {
      addressLine1: req.body.addressLine1 || '',
      addressLine2: req.body.addressLine2 || '',
      town: req.body.town || '',
      county: req.body.county || '',
      postcode: req.body.postcode || '',
      country: req.body.country || '',
      skilledWorker: req.body.skilledWorker || '',
      nationalInsurance: req.body.nationalInsurance || '',
      niNumber: req.body.niNumber || '',
      workingPatterns: asArray(req.body.workingPatterns),
      extraDetails: req.body.extraDetails || '',
      applicationOnlyDetailsProvided: true
    })
    // Re-apply Profile fields so form POST cannot overwrite them
    syncPersonalDetailsFromProfile(application, req.session.user)
    writePreviousNamesToProfile(req.session.user, previousFields)
    setStatus(application, 'personal-details', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/professional-status', (req, res) => {
    renderApply(req, res, 'apply/flow/professional-status')
  })

  router.post('/jobs/:id/apply/professional-status', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const job = getJob(req)
    if (isFurtherEducationJob(job)) {
      const existing = application.professionalStatus || {}
      application.professionalStatus = {
        fe: true,
        relevantQualification: req.body.relevantQualification || '',
        qualificationDetails: req.body.qualificationDetails || '',
        mathsQualification: existing.mathsQualification || '',
        englishQualification: existing.englishQualification || ''
      }
      // FE: maths/English is a follow-on step (OLU screen)
      if (application.statuses['professional-status'] === 'Completed') {
        application.statuses['professional-status'] = 'Incomplete'
      }
      return res.redirect('/jobs/' + req.params.id + '/apply/maths-and-english')
    }
    application.professionalStatus = {
      fe: false,
      qts: req.body.qts || '',
      qtsYear: req.body.qtsYear || '',
      ageRange: req.body.ageRange || '',
      induction: req.body.induction || ''
    }
    setStatus(application, 'professional-status', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/maths-and-english', (req, res) => {
    const job = getJob(req)
    if (!isFurtherEducationJob(job)) {
      return res.redirect('/jobs/' + req.params.id + '/apply/professional-status')
    }
    renderApply(req, res, 'apply/flow/maths-and-english')
  })

  router.post('/jobs/:id/apply/maths-and-english', (req, res) => {
    const job = getJob(req)
    if (!isFurtherEducationJob(job)) {
      return res.redirect('/jobs/' + req.params.id + '/apply/professional-status')
    }
    const application = getApplication(req, String(req.params.id))
    const existing = application.professionalStatus || {}
    application.professionalStatus = Object.assign({}, existing, {
      fe: true,
      mathsQualification: req.body.mathsQualification || '',
      englishQualification: req.body.englishQualification || ''
    })
    setStatus(application, 'professional-status', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/qualifications/new', (req, res) => {
    renderApply(req, res, 'apply/flow/qualification', { item: {}, formAction: 'new' })
  })

  router.post('/jobs/:id/apply/qualifications/new', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.qualifications.push({
      id: nextId('qual'),
      type: req.body.type || 'Undergraduate degree',
      subject: req.body.subject || '',
      organisation: req.body.organisation || '',
      grade: req.body.grade || '',
      year: req.body.year || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/qualifications')
  })

  router.get('/jobs/:id/apply/qualifications/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/qualification', {
      item: findItem(application.qualifications, req.params.itemId),
      formAction: req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/qualifications/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.qualifications.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.type = req.body.type || item.type
      item.subject = req.body.subject || ''
      item.organisation = req.body.organisation || ''
      item.grade = req.body.grade || ''
      item.year = req.body.year || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/qualifications')
  })

  router.get('/jobs/:id/apply/qualifications/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.qualifications = application.qualifications.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/qualifications')
  })

  router.get('/jobs/:id/apply/qualifications', (req, res) => {
    renderApply(req, res, 'apply/flow/qualifications')
  })

  router.post('/jobs/:id/apply/qualifications', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    setStatus(application, 'qualifications', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/training/new', (req, res) => {
    renderApply(req, res, 'apply/flow/training-form', { item: {}, formAction: 'new' })
  })

  router.post('/jobs/:id/apply/training/new', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.training.push({
      id: nextId('train'),
      name: req.body.name || '',
      provider: req.body.provider || '',
      grade: req.body.grade || '',
      date: req.body.date || '',
      length: req.body.length || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/training')
  })

  router.get('/jobs/:id/apply/training/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/training-form', {
      item: findItem(application.training, req.params.itemId),
      formAction: req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/training/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.training.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.name = req.body.name || ''
      item.provider = req.body.provider || ''
      item.grade = req.body.grade || ''
      item.date = req.body.date || ''
      item.length = req.body.length || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/training')
  })

  router.get('/jobs/:id/apply/training/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.training = application.training.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/training')
  })

  router.get('/jobs/:id/apply/training', (req, res) => {
    renderApply(req, res, 'apply/flow/training')
  })

  router.post('/jobs/:id/apply/training', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    setStatus(application, 'training', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/memberships/new', (req, res) => {
    renderApply(req, res, 'apply/flow/membership', { item: { exam: 'No' }, formAction: 'new' })
  })

  router.post('/jobs/:id/apply/memberships/new', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.memberships.push({
      id: nextId('mem'),
      name: req.body.name || '',
      type: req.body.type || '',
      number: req.body.number || '',
      joined: req.body.joined || '',
      exam: req.body.exam || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/memberships')
  })

  router.get('/jobs/:id/apply/memberships/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/membership', {
      item: findItem(application.memberships, req.params.itemId),
      formAction: req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/memberships/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.memberships.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.name = req.body.name || ''
      item.type = req.body.type || ''
      item.number = req.body.number || ''
      item.joined = req.body.joined || ''
      item.exam = req.body.exam || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/memberships')
  })

  router.get('/jobs/:id/apply/memberships/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.memberships = application.memberships.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/memberships')
  })

  router.get('/jobs/:id/apply/memberships', (req, res) => {
    renderApply(req, res, 'apply/flow/memberships')
  })

  router.post('/jobs/:id/apply/memberships', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    setStatus(application, 'memberships', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/work-history/job', (req, res) => {
    renderApply(req, res, 'apply/flow/job', { item: {}, formAction: 'job' })
  })

  router.post('/jobs/:id/apply/work-history/job', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.jobs.push({
      id: nextId('role'),
      organisation: req.body.organisation || '',
      title: req.body.title || '',
      subjects: req.body.subjects || '',
      startMonth: req.body.startMonth || '',
      startYear: req.body.startYear || '',
      endMonth: req.body.endMonth || '',
      endYear: req.body.endYear || '',
      current: req.body.current || '',
      duties: req.body.duties || '',
      reason: req.body.reason || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history/job/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/job', {
      item: findItem(application.jobs, req.params.itemId),
      formAction: 'job/' + req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/work-history/job/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.jobs.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.organisation = req.body.organisation || ''
      item.title = req.body.title || ''
      item.subjects = req.body.subjects || ''
      item.startMonth = req.body.startMonth || ''
      item.startYear = req.body.startYear || ''
      item.endMonth = req.body.endMonth || ''
      item.endYear = req.body.endYear || ''
      item.current = req.body.current || ''
      item.duties = req.body.duties || ''
      item.reason = req.body.reason || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history/job/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.jobs = application.jobs.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history/gap', (req, res) => {
    renderApply(req, res, 'apply/flow/gap', {
      item: { type: req.query.type || 'work' },
      formAction: 'gap'
    })
  })

  router.post('/jobs/:id/apply/work-history/gap', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.gaps.push({
      id: nextId('gap'),
      type: req.body.type || 'work',
      reason: req.body.reason || '',
      organisation: req.body.organisation || '',
      startMonth: req.body.startMonth || '',
      startYear: req.body.startYear || '',
      endMonth: req.body.endMonth || '',
      endYear: req.body.endYear || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history/gap/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/gap', {
      item: findItem(application.gaps, req.params.itemId),
      formAction: 'gap/' + req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/work-history/gap/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.gaps.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.type = req.body.type || item.type
      item.reason = req.body.reason || ''
      item.organisation = req.body.organisation || ''
      item.startMonth = req.body.startMonth || ''
      item.startYear = req.body.startYear || ''
      item.endMonth = req.body.endMonth || ''
      item.endYear = req.body.endYear || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history/gap/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.gaps = application.gaps.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/work-history')
  })

  router.get('/jobs/:id/apply/work-history', (req, res) => {
    renderApply(req, res, 'apply/flow/work-history')
  })

  router.post('/jobs/:id/apply/work-history', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    setStatus(application, 'work-history', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/personal-statement', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const text = (application.personalStatement || '').trim()
    const wordCount = text ? text.split(/\s+/).length : 0
    renderApply(req, res, 'apply/flow/personal-statement', { wordCount })
  })

  router.post('/jobs/:id/apply/personal-statement', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.personalStatement = req.body.personalStatement || ''
    setStatus(application, 'personal-statement', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/references/new', (req, res) => {
    renderApply(req, res, 'apply/flow/reference', { item: {}, formAction: 'new' })
  })

  router.post('/jobs/:id/apply/references/new', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.references.push({
      id: nextId('ref'),
      name: req.body.name || '',
      jobTitle: req.body.jobTitle || '',
      organisation: req.body.organisation || '',
      relationship: req.body.relationship || '',
      email: req.body.email || '',
      phone: req.body.phone || '',
      current: req.body.current || ''
    })
    res.redirect('/jobs/' + req.params.id + '/apply/references')
  })

  router.get('/jobs/:id/apply/references/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    renderApply(req, res, 'apply/flow/reference', {
      item: findItem(application.references, req.params.itemId),
      formAction: req.params.itemId + '/edit'
    })
  })

  router.post('/jobs/:id/apply/references/:itemId/edit', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    const item = application.references.find(entry => entry.id === req.params.itemId)
    if (item) {
      item.name = req.body.name || ''
      item.jobTitle = req.body.jobTitle || ''
      item.organisation = req.body.organisation || ''
      item.relationship = req.body.relationship || ''
      item.email = req.body.email || ''
      item.phone = req.body.phone || ''
      item.current = req.body.current || ''
    }
    res.redirect('/jobs/' + req.params.id + '/apply/references')
  })

  router.get('/jobs/:id/apply/references/:itemId/delete', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.references = application.references.filter(entry => entry.id !== req.params.itemId)
    res.redirect('/jobs/' + req.params.id + '/apply/references')
  })

  router.get('/jobs/:id/apply/references', (req, res) => {
    renderApply(req, res, 'apply/flow/references')
  })

  router.post('/jobs/:id/apply/references', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.contactReferees = req.body.contactReferees || ''
    setStatus(application, 'references', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/equal-opportunities', (req, res) => {
    renderApply(req, res, 'apply/flow/equal-opportunities')
  })

  router.post('/jobs/:id/apply/equal-opportunities', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.equalOpportunities = {
      disability: req.body.disability || '',
      age: req.body.age || '',
      sex: req.body.sex || '',
      genderIdentity: req.body.genderIdentity || '',
      ethnicity: req.body.ethnicity || '',
      orientation: req.body.orientation || '',
      religion: req.body.religion || ''
    }
    setStatus(application, 'equal-opportunities', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/support', (req, res) => {
    renderApply(req, res, 'apply/flow/support')
  })

  router.post('/jobs/:id/apply/support', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.support = {
      needed: req.body.needed || '',
      details: req.body.details || ''
    }
    setStatus(application, 'support', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/declarations', (req, res) => {
    renderApply(req, res, 'apply/flow/declarations')
  })

  router.post('/jobs/:id/apply/declarations', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.declarations = {
      safeguarding: req.body.safeguarding || '',
      relationship: req.body.relationship || ''
    }
    setStatus(application, 'declarations', req.body.completed)
    res.redirect(taskListPath(req.params.id))
  })

  router.get('/jobs/:id/apply/review', (req, res) => {
    const jobId = String(req.params.id)
    const application = getApplication(req, jobId)
    syncPersonalDetailsFromProfile(application, req.session.user)
    const submitErrors = validateApplicationForSubmit(application, jobId)
    renderApply(req, res, 'apply/flow/review', { submitErrors })
  })

  router.post('/jobs/:id/apply/review', (req, res) => {
    const jobId = String(req.params.id)
    const application = getApplication(req, jobId)
    syncPersonalDetailsFromProfile(application, req.session.user)
    const submitErrors = validateApplicationForSubmit(application, jobId)
    if (submitErrors.length) {
      return renderApply(req, res, 'apply/flow/review', { submitErrors })
    }
    application.submitted = true
    res.redirect('/jobs/' + req.params.id + '/apply/submitted')
  })

  router.get('/jobs/:id/apply/submitted', (req, res) => {
    renderApply(req, res, 'apply/flow/submitted', { feedbackSent: false })
  })

  router.post('/jobs/:id/apply/submitted', (req, res) => {
    const application = getApplication(req, String(req.params.id))
    application.feedback = {
      satisfaction: req.body.satisfaction || '',
      suggestions: req.body.suggestions || '',
      research: req.body.research || ''
    }
    renderApply(req, res, 'apply/flow/submitted', { feedbackSent: true })
  })
}
