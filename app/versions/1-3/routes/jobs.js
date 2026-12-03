
const fs = require('fs')
const path = require('path')
const _ = require('lodash')
const users = require('../data/users.json')
const { tagClassForStatus } = require('../lib/application-status-tags')
const { showAdditionalAllowancesOnJobListing } = require('../lib/quick-apply-fe')
const { redirectAfterJobseekerSignIn } = require('../lib/profiles-retirement')
const liveProxy = require('./live-proxy')

function prototypeVersions () {
  const versionsDir = path.join(__dirname, '..', '..')
  return fs.readdirSync(versionsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^\d+-\d+$/.test(entry.name))
    .map(entry => entry.name)
    .sort()
}

function getHomepageLocationOptions() {
  return [
    {
      label: 'North West',
      items: [
        'Liverpool',
        'Greater Manchester',
        'Lancashire, Blackburn and Blackpool',
        'Cheshire East',
        'Cheshire West and Chester'
      ]
    },
    {
      label: 'Yorkshire and The Humber',
      items: [
        'Sheffield',
        'Leeds',
        'Bradford',
        'Doncaster',
        'North Riding Of Yorkshire'
      ]
    },
    {
      label: 'North East',
      items: [
        'Newcastle Upon Tyne',
        'Middlesbrough',
        'Sunderland',
        'North Tyneside',
        'Northumberland'
      ]
    },
    {
      label: 'London',
      items: [
        'Bexley',
        'Havering',
        'Barnet',
        'Enfield',
        'Kensington and Chelsea'
      ]
    },
    {
      label: 'South East',
      items: [
        'Hampshire',
        'Surrey',
        'Kent and Medway',
        'West Sussex',
        'East Sussex, Brighton and Hove'
      ]
    },
    {
      label: 'South West',
      items: [
        'Bristol',
        'Gloucestershire and Gloucester',
        'Devon, Plymouth and Torbay',
        'Cornwall',
        'Dorset, Bournemouth, Christchurch and Poole'
      ]
    },
    {
      label: 'West Midlands',
      items: [
        'Birmingham',
        'Worcestershire',
        'Shropshire and Telford and Wrekin',
        'Staffordshire and Stoke',
        'Warwickshire'
      ]
    },
    {
      label: 'East Midlands',
      items: [
        'Derby',
        'Nottingham',
        'Leicester',
        'Lincolnshire and Lincoln',
        'Northamptonshire and Northampton'
      ]
    },
    {
      label: 'East Of England',
      items: [
        'Essex, Southend and Thurrock',
        'Bedfordshire',
        'Hertfordshire',
        'Suffolk',
        'Norfolk'
      ]
    }
  ].map(group => ({
    label: group.label,
    items: [group.label, ...group.items].map(item => ({
      value: item,
      text: item
    }))
  }))
}

module.exports = router => {

  router.all('/compare/live', liveProxy)
  router.all('/compare/live/*splat', liveProxy)

  router.get('/', (req, res) => {
    res.render('prototypes/index')
  })

  router.get('/documentation', (req, res) => {
    const browse = require('../data/documentation-index')
    res.render('prototypes/documentation-index', { browse })
  })

  router.get('/documentation/about', (req, res) => {
    res.render('prototypes/documentation-about')
  })

  router.get('/mobile', (req, res) => {
    res.render('prototypes/mobile')
  })

  router.get('/mobile-email', (req, res) => {
    res.render('prototypes/mobile-email')
  })

  router.get('/compare', (req, res) => {
    const versions = prototypeVersions().map(function (version) {
      return {
        id: version,
        label: 'v' + version.replace('-', '.'),
        url: '/' + version + '/home'
      }
    })
    res.render('prototypes/compare', {
      versions: versions,
      liveUrl: '/1-3/compare/live',
      leftVersion: versions.find(function (version) { return version.id === '1-2' }) || versions[0],
      rightVersion: versions.find(function (version) { return version.id === '1-3' }) || versions[versions.length - 1]
    })
  })

  router.get('/signed-in', (req, res) => {
    req.session.data.signedIn = true
    if (!req.session.user) {
      req.session.user = users[0]
    }
    return redirectAfterJobseekerSignIn(req, res, '/jobseekers/account')
  })

  router.get('/jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/index', {
      jobs
    })
  })

  router.get('/teaching', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/teaching', {
      jobs
    })
  })


  router.get('/support-jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/landing_page_support_roles', {
      jobs
    })
  })

  router.get('/support-jobs-2', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/landing_page2_support_roles', {
      jobs
    })
  })

  router.get('/leadership-jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/landing_page_leadership_roles', {
      jobs
    })
  })

  router.get('/new-teachers-campaign', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/new-teachers-campaign', {
      jobs
    })
  })

  router.get('/new-teachers-campaign2', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/new-teachers-campaign2', {
      jobs
    })
  })

  router.get('/school-business-manager-jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/school-business-manager-jobs', {
      jobs
    })
  })

  router.get('/exam-invigilator-jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/exam-invigilator-jobs', {
      jobs
    })
  })

  router.get('/after-school-breakfast-club-assistant-jobs', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/after-school-breakfast-club-assistant-jobs', {
      jobs
    })
  })

  router.get('/download-app-job-example', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-example', {
      jobs
    })
  })

  router.get('/download-app-job-example-loggedin', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-example-loggedin', {
      jobs
    })
  })

  router.get('/download-app-job-personal-details', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-personal-details', {
      jobs
    })
  })

  router.get('/download-app-job-upload-doc', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-upload-doc', {
      jobs
    })
  })

  router.get('/download-app-job-example-loggedin-complete', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-example-loggedin-complete', {
      jobs
    })
  })

  router.get('/download-app-job-example-loggedin-filledin', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/download-app-job-example-loggedin-filledin', {
      jobs
    })
  })

  const {
    ensureJobseekerAlerts,
    seedJobseekerAlerts,
    mergeMissingDefaultAlerts,
    updateAlert,
    deleteAlert,
    findAlert,
    ensureSignedInJobseeker
  } = require('../lib/jobseeker-session')
  const jobseekerNotifications = require('../data/jobseeker-notifications')
  const { withMetadataBadges } = require('../lib/notification-metadata')
  const { handleSavedJobsGet } = require('../lib/saved-jobs-page')

  router.get('/jobseekers/account', (req, res) => {
    ensureSignedInJobseeker(req, users)
    res.render('jobseekers/account')
  })

  router.get('/jobseekers/saved_jobs', (req, res) => {
    ensureSignedInJobseeker(req, users)
    handleSavedJobsGet(req, res)
  })

  router.get('/jobseekers/subscriptions', (req, res) => {
    ensureSignedInJobseeker(req, users)
    if (req.query.jobAlertState === 'empty') {
      seedJobseekerAlerts(req.session, { empty: true })
    } else if (req.query.jobAlertState === 'alert') {
      seedJobseekerAlerts(req.session)
    } else {
      mergeMissingDefaultAlerts(req.session)
    }
    const alerts = ensureJobseekerAlerts(req.session)
    const showJobAlertCreatedBanner = req.session.data.jobAlertCreated === true || req.session.data.jobAlertCreated === 'true'
    const showJobAlertUpdatedBanner = req.session.data.jobAlertUpdated === true
    const showJobAlertDeletedBanner = req.session.data.jobAlertDeleted === true
    const showJobAlertsImportedBanner = req.session.data.jobAlertsImported === true
    delete req.session.data.jobAlertCreated
    delete req.session.data.jobAlertUpdated
    delete req.session.data.jobAlertDeleted
    delete req.session.data.jobAlertsImported
    res.render('jobseekers/subscriptions', {
      jobseekerAlerts: alerts,
      showJobAlertCreatedBanner,
      showJobAlertUpdatedBanner,
      showJobAlertDeletedBanner,
      showJobAlertsImportedBanner
    })
  })

  router.post('/jobseekers/subscriptions/update', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const alertId = req.body.alertId
    const frequency = req.body.frequency
    if (alertId && frequency) {
      updateAlert(req.session, alertId, { frequency })
      req.session.data.jobAlertUpdated = true
    }
    res.redirect('/jobseekers/subscriptions')
  })

  router.post('/jobseekers/subscriptions/toggle-status', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const alert = findAlert(req.session, req.body.alertId)
    if (alert) {
      alert.status = alert.status === 'active' ? 'inactive' : 'active'
      req.session.data.jobAlertUpdated = true
    }
    res.redirect('/jobseekers/subscriptions')
  })

  const deleteJobAlert = (req, res, alertId) => {
    ensureSignedInJobseeker(req, users)
    if (deleteAlert(req.session, alertId)) {
      req.session.data.jobAlertDeleted = true
    }
    res.redirect('/jobseekers/subscriptions')
  }

  router.get('/jobseekers/subscriptions/delete', (req, res) => {
    deleteJobAlert(req, res, req.query.alertId)
  })

  router.post('/jobseekers/subscriptions/delete', (req, res) => {
    deleteJobAlert(req, res, req.body.alertId)
  })

  router.get('/jobseekers/notifications', (req, res) => {
    ensureSignedInJobseeker(req, users)

    const {
      applyNotificationPrototypeState,
      isNotificationsInboxEmpty
    } = require('../lib/notification-inbox-prototype')
    applyNotificationPrototypeState(req)

    if (isNotificationsInboxEmpty(req)) {
      return res.render('jobseekers/notifications', {
        notificationsInboxEmpty: true
      })
    }

    const notificationDateValue = (dateLabel) => {
      const parsed = Date.parse(dateLabel)
      return Number.isNaN(parsed) ? 0 : parsed
    }

    const shortDisplayDate = (dateLabel) => {
      const parsed = Date.parse(dateLabel)
      if (Number.isNaN(parsed)) return dateLabel
      return new Date(parsed).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    }

    const enrichNotification = (item) => {
      const meta = (item.detail && item.detail.metadata) || []
      const organisationRow = meta.find(row => row.key === 'Organisation')
      return Object.assign({}, item, {
        from: (item.detail && item.detail.from) || (organisationRow && organisationRow.value) || 'Teaching Vacancies',
        organisation: (organisationRow && organisationRow.value) || '',
        displayDate: shortDisplayDate(item.date)
      })
    }

    const allNotifications = jobseekerNotifications.map(enrichNotification)
    const unreadCount = allNotifications.filter(item => item.unread).length
    const readCount = allNotifications.length - unreadCount

    const readFilter = typeof req.query.filter === 'string' ? req.query.filter.trim() : 'all'
    const typeFilter = typeof req.query.type === 'string' ? req.query.type.trim() : ''
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'date-desc'
    const allowedReadFilters = new Set(['all', 'unread', 'read'])
    const activeReadFilter = allowedReadFilters.has(readFilter) ? readFilter : 'all'
    const allowedSorts = new Set(['date-desc', 'date-asc', 'subject-asc', 'subject-desc'])
    const activeSort = allowedSorts.has(sort) ? sort : 'date-desc'

    const typeLabels = {
      application_status: 'Application updates',
      interview: 'Interviews',
      draft_application: 'Draft applications',
      hiring_team_message: 'Messages from schools'
    }

    const typeCounts = allNotifications.reduce((counts, item) => {
      if (item.type) counts[item.type] = (counts[item.type] || 0) + 1
      return counts
    }, {})

    let filtered = allNotifications.slice()
    if (activeReadFilter === 'unread') {
      filtered = filtered.filter(item => item.unread)
    } else if (activeReadFilter === 'read') {
      filtered = filtered.filter(item => !item.unread)
    }
    if (typeFilter && typeLabels[typeFilter]) {
      filtered = filtered.filter(item => item.type === typeFilter)
    }

    filtered.sort((a, b) => {
      if (activeSort === 'date-asc') {
        return notificationDateValue(a.date) - notificationDateValue(b.date)
      }
      if (activeSort === 'subject-asc') {
        return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' })
      }
      if (activeSort === 'subject-desc') {
        return b.title.localeCompare(a.title, 'en', { sensitivity: 'base' })
      }
      return notificationDateValue(b.date) - notificationDateValue(a.date)
    })

    const notificationsQuery = (overrides = {}) => {
      const params = new URLSearchParams()
      const filterValue = overrides.filter !== undefined ? overrides.filter : activeReadFilter
      const typeValue = overrides.type !== undefined ? overrides.type : typeFilter
      const sortValue = overrides.sort !== undefined ? overrides.sort : activeSort
      const pageValue = overrides.page !== undefined ? overrides.page : undefined

      if (filterValue && filterValue !== 'all') params.set('filter', filterValue)
      if (typeValue) params.set('type', typeValue)
      if (sortValue && sortValue !== 'date-desc') params.set('sort', sortValue)
      if (pageValue && pageValue > 1) params.set('page', String(pageValue))

      const query = params.toString()
      return query ? `?${query}` : ''
    }

    const pageSize = 10
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
    const requestedPage = parseInt(req.query.page, 10)
    const currentPage = Math.min(pageCount, Math.max(1, requestedPage || 1))
    const start = (currentPage - 1) * pageSize
    const pageNotifications = filtered.slice(start, start + pageSize)

    const mailboxFilterItems = [
      {
        value: 'all',
        text: `All notifications (${allNotifications.length})`,
        selected: activeReadFilter === 'all'
      },
      {
        value: 'unread',
        text: `Unread (${unreadCount})`,
        selected: activeReadFilter === 'unread'
      },
      {
        value: 'read',
        text: `Read (${readCount})`,
        selected: activeReadFilter === 'read'
      }
    ]

    const typeFilterItems = [
      {
        value: '',
        text: 'All types',
        selected: !typeFilter
      },
      ...Object.keys(typeLabels)
        .filter(typeId => typeCounts[typeId])
        .map(typeId => ({
          value: typeId,
          text: `${typeLabels[typeId]} (${typeCounts[typeId]})`,
          selected: typeFilter === typeId
        }))
    ]

    const sortFilterItems = [
      { value: 'date-desc', text: 'Newest first', selected: activeSort === 'date-desc' },
      { value: 'date-asc', text: 'Oldest first', selected: activeSort === 'date-asc' },
      { value: 'subject-asc', text: 'Subject (A to Z)', selected: activeSort === 'subject-asc' },
      { value: 'subject-desc', text: 'Subject (Z to A)', selected: activeSort === 'subject-desc' }
    ]

    res.render('jobseekers/notifications', {
      notifications: pageNotifications,
      filteredCount: filtered.length,
      unreadCount,
      activeReadFilter,
      typeFilter,
      activeSort,
      mailboxFilterItems,
      typeFilterItems,
      sortFilterItems,
      currentPage,
      pageCount,
      previousHref: currentPage > 1 ? `/jobseekers/notifications${notificationsQuery({ page: currentPage - 1 })}` : '',
      nextHref: currentPage < pageCount ? `/jobseekers/notifications${notificationsQuery({ page: currentPage + 1 })}` : '',
      paginationItems: Array.from({ length: pageCount }, (_, index) => {
        const number = index + 1
        return {
          number,
          href: `/jobseekers/notifications${notificationsQuery({ page: number })}`,
          current: number === currentPage
        }
      })
    })
  })

  router.get('/jobseekers/notifications/:id', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const notification = jobseekerNotifications.find(item => item.id === req.params.id)
    if (!notification) {
      return res.redirect('/jobseekers/notifications')
    }
    res.render('jobseekers/notification-detail', {
      notification: withMetadataBadges(notification),
      user: req.session.user
    })
  })

  router.get('/jobseekers/job_applications', (req, res) => {
    ensureSignedInJobseeker(req, users)
    const statuses = [
      { status: 'Draft', activityLabel: 'Last edited' },
      { status: 'Offered' },
      { status: 'Interviewing', activityLabel: 'Interviewing' },
      { status: 'Shortlisted', activityLabel: 'Shortlisted' },
      { status: 'Submitted', activityLabel: 'Submitted' },
      { status: 'Rejected', activityLabel: 'Rejected' }
    ]
    const activityDates = [
      '2 October 2026 at 11:12am',
      '30 September 2026 at 11:00am',
      '29 September 2026 at 11:17am',
      '29 September 2026 at 4:04pm',
      '28 September 2026 at 11:09am'
    ]
    const formatDay = value => {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      })
    }
    const jobs = req.session.data.jobs || []
    const stored = req.session.data.applications || {}
    const removed = req.session.data.deletedApplications || {}
    const summarise = job => {
      const address = job.organisation && job.organisation.address
      return {
        id: job.id,
        title: job.title,
        reference: String(job.id).slice(-3),
        organisation: [
          job.organisation && job.organisation.name,
          address && address.address1,
          address && address.town
        ].filter(Boolean).join(', '),
        closingDate: `${formatDay(job.closingDate)} at ${job.closingTime || '5pm'}`
      }
    }
    const real = Object.keys(stored).map(id => {
      if (removed[id]) return null
      const job = jobs.find(item => String(item.id) === String(id))
      if (!job) return null
      const submitted = !!stored[id].submitted
      return Object.assign(summarise(job), {
        status: submitted ? 'Submitted' : 'Draft',
        tagClass: tagClassForStatus(submitted ? 'Submitted' : 'Draft'),
        activity: submitted ? 'Submitted' : 'Draft application',
        href: submitted
          ? `/jobs/${job.id}/apply/submitted`
          : `/jobs/${job.id}/apply/task-list`
      })
    }).filter(Boolean)
    const realIds = new Set(real.map(application => String(application.id)))
    const sample = jobs
      .filter(job => job.status === 'Active' && !realIds.has(String(job.id)) && !removed[String(job.id)])
      .map((job, index) => {
        const status = statuses[index % statuses.length]
        const href = status.status === 'Draft' && job.isUsingApplicationForm === 'Yes'
          ? `/jobs/${job.id}/apply/task-list`
          : `/jobs/${job.id}`
        return Object.assign(summarise(job), {
          status: status.status,
          tagClass: tagClassForStatus(status.status),
          activity: status.activityLabel ? `${status.activityLabel}: ${activityDates[index % activityDates.length]}` : '',
          href
        })
      })
    const allApplications = real.concat(sample)
    const statusOrder = ['Draft', 'Submitted', 'Shortlisted', 'Interviewing', 'Offered', 'Rejected']
    const statusCounts = allApplications.reduce((counts, application) => {
      const key = application.status
      counts[key] = (counts[key] || 0) + 1
      return counts
    }, {})
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : ''
    const applications = statusFilter
      ? allApplications.filter(application => application.status === statusFilter)
      : allApplications

    const applicationsQuery = (pageNumber) => {
      const params = new URLSearchParams()
      if (statusFilter) params.set('status', statusFilter)
      if (pageNumber && pageNumber > 1) params.set('page', String(pageNumber))
      const query = params.toString()
      return query ? `?${query}` : ''
    }

    const pageSize = 10
    const pageCount = Math.max(1, Math.ceil(applications.length / pageSize))
    const requestedPage = parseInt(req.query.page, 10)
    const currentPage = Math.min(pageCount, Math.max(1, requestedPage || 1))
    const start = (currentPage - 1) * pageSize

    const statusFilterItems = [
      {
        value: '',
        text: `Show all (${allApplications.length})`,
        selected: !statusFilter
      },
      ...statusOrder
        .filter(status => statusCounts[status])
        .map(status => ({
          value: status,
          text: `${status} (${statusCounts[status]})`,
          selected: statusFilter === status
        }))
    ]

    res.render('jobseekers/job-applications', {
      activeNav: 'applications',
      accountAreaMain: true,
      applications: applications.slice(start, start + pageSize),
      applicationCount: applications.length,
      statusFilter,
      statusFilterItems,
      currentPage,
      pageCount,
      previousHref: currentPage > 1 ? `/jobseekers/job_applications${applicationsQuery(currentPage - 1)}` : '',
      nextHref: currentPage < pageCount ? `/jobseekers/job_applications${applicationsQuery(currentPage + 1)}` : '',
      paginationItems: Array.from({ length: pageCount }, (_, index) => {
        const number = index + 1
        return {
          number,
          href: `/jobseekers/job_applications${applicationsQuery(number)}`,
          current: number === currentPage
        }
      })
    })
  })

  router.get('/jobs/application-status', (req, res) => {
    res.render('jobs/application-status')
  })

  router.post('/jobs/application-status', (req, res) => {
    res.redirect('/jobs/application-status')
  })

  // Teaching qualification prototype journey
  router.get('/apply/professional-status', (req, res) => {
    res.render('apply/professional-status')
  })

  router.post('/apply/professional-status', (req, res) => {
    req.session.data.teachingQualification = req.body.teachingQualification
    req.session.data.teachingQualificationType = req.body.teachingQualificationType
    req.session.data.teachingQualificationName = req.body.teachingQualificationName
    req.session.data.undertakeTeachingQualification = req.body.undertakeTeachingQualification
    req.session.data.undertakeMentoring = req.body.undertakeMentoring
    req.session.data.professionalStatusCompleted = req.body.professionalStatusCompleted
    res.redirect('/apply/maths-and-english')
  })

  router.get('/apply/maths-and-english', (req, res) => {
    res.render('apply/maths-and-english')
  })

  router.post('/apply/maths-and-english', (req, res) => {
    req.session.data.mathsQualification = req.body.mathsQualification
    req.session.data.englishQualification = req.body.englishQualification
    res.redirect('/apply/references_nochildren')
  })

  router.get('/apply/teaching-role', (req, res) => {
    res.redirect('/apply/references_nochildren')
  })

  router.post('/apply/teaching-role', (req, res) => {
    req.session.data.teachingRole = req.body.teachingRole
    res.redirect('/apply/references_nochildren')
  })

  router.get('/apply-with-cv', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/apply-with-cv', {
      jobs
    })
  })

  router.post('/apply-with-cv', (req, res) => {
    res.render('jobs/apply-with-cv', {
      jobs: req.session.data.jobs.filter(job => job.status == 'Active')
    })
  })

  router.get('/primary', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/primary', {
      jobs
    })
  })

  router.get('/secondary', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/secondary', {
      jobs
    })
  })

  router.get('/secondary2', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/secondary2', {
      jobs
    })
  })

  router.get('/home', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/home', {
      jobs,
      locationOptions: getHomepageLocationOptions(),
      homeSearchStack: Object.prototype.hasOwnProperty.call(req.query, 'v2'),
      homeHeroV1: Object.prototype.hasOwnProperty.call(req.query, 'v1')
    })
  })

  router.get('/home-v2', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/home-v2', {
      jobs,
      locationOptions: getHomepageLocationOptions()
    })
  })

  router.get('/question', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/question', {
      jobs
    })
  })

  router.post('/question', (req, res) => {
    var liveInUK = req.session.data['typeofjob']

    if (liveInUK == "teaching"){
        res.redirect("/teaching")
    } else {
        res.redirect("/support")
    }
  })

  router.get('/support', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/support', {
      jobs
    })
  })

  function renderUnhappy (req, res) {
    const jobs = (req.session.data && req.session.data.jobs) || []
    const job = jobs.find(item => String(item.id) === String(req.query.job))
    res.render('apply/unhappy', { job: job })
  }

  router.get('/jobs/unhappy', renderUnhappy)

  router.get('/apply/unhappy', renderUnhappy)

  router.get('/jobs/external-advert', (req, res) => {
    const jobs = (req.session.data && req.session.data.jobs) || []
    const job = jobs.find(item => String(item.id) === String(req.query.job))
    res.render('jobs/external-advert', { job: job })
  })

  router.get('/jobs/:id/save', (req, res) => {
    const jobs = req.session.data.jobs || []
    const job = jobs.find(item => String(item.id) === String(req.params.id))
    if (!job) {
      if (req.query.inline === '1') {
        return res.status(404).json({ ok: false })
      }
      return res.redirect('/jobs')
    }
    if (!req.session.data.signedIn) {
      if (req.query.inline === '1') {
        return res.status(401).json({ ok: false, reason: 'sign-in-required' })
      }
      const { returnUrlFromRequest } = require('../lib/return-url')
      const refererPath = req.get('Referer')
      let returnUrl = returnUrlFromRequest(req)
      if (refererPath) {
        try {
          const referer = new URL(refererPath, `${req.protocol}://${req.get('host')}`)
          returnUrl = referer.pathname.replace(/^\/1-[0-3](?=\/)/, '') + referer.search
        } catch (e) {
          // keep request-based return URL
        }
      }
      const params = new URLSearchParams({ from: 'savejob' })
      if (returnUrl) {
        params.set('returnUrl', returnUrl)
      }
      return res.redirect('/account/sign-in/jobseeker?' + params.toString())
    }
    if (!Array.isArray(req.session.data.savedJobs)) req.session.data.savedJobs = []
    const jobId = String(job.id)
    if (!req.session.data.savedJobs.map(String).includes(jobId)) {
      req.session.data.savedJobs.push(jobId)
    }
    if (req.query.inline === '1') {
      return res.json({ ok: true, saved: true, jobId })
    }
    req.flash('success', 'job-saved')
    res.redirect('/jobs/' + job.id)
  })

  router.get('/jobs/:id/unsave', (req, res) => {
    if (!Array.isArray(req.session.data.savedJobs)) req.session.data.savedJobs = []
    const jobId = String(req.params.id)
    req.session.data.savedJobs = req.session.data.savedJobs.filter(savedId => String(savedId) !== jobId)
    if (req.query.inline === '1') {
      return res.json({ ok: true, saved: false, jobId })
    }
    const referer = req.get('Referer')
    res.redirect(referer || '/search/applications')
  })

  router.get('/jobs/:id', (req, res) => {
    const jobs = req.session.data.jobs || []
    const job = jobs.find(item => item.id == req.params.id)
    const similarJobs = jobs.filter(item => item.status == 'Active' && item.id != req.params.id).slice(0, 4)
    let daysRemaining = 0

    if (job && job.closingDate) {
      const closing = new Date(job.closingDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      daysRemaining = Math.ceil((closing - today) / 86400000)
    }

    res.render('jobs/show', {
      job,
      similarJobs,
      daysRemaining,
      showAdditionalAllowances: showAdditionalAllowancesOnJobListing(job)
    })
  })

  router.get('/jobsnew/:id', (req, res) => {
    let jobs = req.session.data.jobs
    let job = jobs.find(job => job.id == req.params.id)
    res.render('jobs/show_new', {
      job
    })
  })

  router.get('/alert', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('account/jobalerts/jobalert', {
      jobs
    })
  })

  //FE Option B

  router.get('/jobsfe', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/indexfe', {
      jobs
    })
  })

  //FE ONLY SERVICE Option C

  router.get('/jobsfeonly', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/index_feonly', {
      jobs
    })
  })

   router.get('/jobsfeonly_alert', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/index_feonly_jobalert', {
      jobs
    })
  })

  //FE ONLY SERVICE Option A

  const nonTeachingRolesData = require('../data/non-teaching-roles')
  const feSubjectItems = [
    { value: 'Accounting', text: 'Accounting', hint: 'includes Finance and accounting' },
    { value: 'Art and design', text: 'Art and design' },
    { value: 'Biology', text: 'Biology' },
    { value: 'Business studies', text: 'Business studies' },
    { value: 'Chemistry', text: 'Chemistry' },
    { value: 'Citizenship', text: 'Citizenship' },
    { value: 'Classics', text: 'Classics', hint: 'includes latin' },
    { value: 'Computing', text: 'Computing', hint: 'includes Computer science, Information technology, and ICT' },
    { value: 'Dance', text: 'Dance' },
    { value: 'Design and technology', text: 'Design and technology', hint: 'includes Product design, Textiles and Systems and control' },
    { value: 'Drama', text: 'Drama', hint: 'includes Theatre studies and Performing arts' },
    { value: 'Economics', text: 'Economics' },
    { value: 'Engineering', text: 'Engineering' },
    { value: 'English', text: 'English', hint: 'includes English language and literature' },
    { value: 'Food technology', text: 'Food technology', hint: 'includes Hospitality and catering' },
    { value: 'French', text: 'French' },
    { value: 'Geography', text: 'Geography' },
    { value: 'German', text: 'German' },
    { value: 'Health and social care', text: 'Health and social care' },
    { value: 'History', text: 'History' },
    { value: 'Humanities', text: 'Humanities' },
    { value: 'ICT', text: 'ICT' },
    { value: 'Languages', text: 'Languages', hint: 'includes MFL (Modern Foreign Languages)' },
    { value: 'Law', text: 'Law' },
    { value: 'Mandarin', text: 'Mandarin' },
    { value: 'Mathematics', text: 'Mathematics' },
    { value: 'Media studies', text: 'Media studies' },
    { value: 'Music', text: 'Music' },
    { value: 'Philosophy', text: 'Philosophy' },
    { value: 'Physical education', text: 'Physical education' },
    { value: 'Physics', text: 'Physics' },
    { value: 'Politics', text: 'Politics' },
    { value: 'PSHE', text: 'PSHE' },
    { value: 'Psychology', text: 'Psychology' },
    { value: 'Religious education', text: 'Religious education', hint: 'includes Religious studies' },
    { value: 'Science', text: 'Science' },
    { value: 'Social sciences', text: 'Social sciences' },
    { value: 'Sociology', text: 'Sociology' },
    { value: 'Spanish', text: 'Spanish' },
    { value: 'Statistics', text: 'Statistics' }
  ]

  function quickApplySelected (value) {
    if (!value) return false
    const values = Array.isArray(value) ? value : [value]
    return values.indexOf('Apply online') !== -1
  }

  function jobsForListing (req, res) {
    if (req.query['filters-applied'] === 'true' && !quickApplySelected(req.query['filter-quick'])) {
      delete req.session.data['filter-quick']
      if (res.locals && res.locals.data) delete res.locals.data['filter-quick']
    }

    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')

    if (quickApplySelected(req.session.data['filter-quick'])) {
      jobs = jobs.filter(job => job.isUsingApplicationForm === 'Yes')
    }

    return jobs
  }

  router.get('/jobsfemerge', (req, res) => {
    let jobs = jobsForListing(req, res)
    res.render('jobs/fe/index_femerge', {
      jobs,
      nonTeachingRoles: nonTeachingRolesData.roles,
      nonTeachingRoleCategories: nonTeachingRolesData.categories,
      showNonTeachingRoles: false,
      filterFormAction: '/femerge',
      clearFiltersHref: '/femerge/clear-filters',
      showFeSubjects: true
    })
  })

  router.get('/femerge', (req, res) => {
    let jobs = jobsForListing(req, res)
    res.render('jobs/fe/index_femerge', {
      jobs,
      nonTeachingRoles: nonTeachingRolesData.roles,
      nonTeachingRoleCategories: nonTeachingRolesData.categories,
      showNonTeachingRoles: false,
      filterFormAction: '/femerge',
      clearFiltersHref: '/femerge/clear-filters',
      showFeSubjects: true
    })
  })

  router.get('/femerge/clear-filters', (req, res) => {
    req.session.data['filter-role'] = ''
    req.session.data['filter-phase'] = ''
    req.session.data['filter-subject'] = ''
    req.session.data['filter-suitability'] = ''
    req.session.data['filter-workingPatterns'] = ''
    req.session.data['filter-keyStages'] = ''
    req.session.data['filter-quick'] = ''
    req.session.data['filter-international'] = ''
    req.session.data['filter-organisation'] = ''
    req.session.data['filter-school'] = ''
    req.session.data['filters'] = ''

    res.redirect('/femerge')
  })

  router.get('/femerge/remove-filter', (req, res) => {
    const name = req.query.name
    const value = req.query.value

    if (name && value) {
      if (name.startsWith('filters.')) {
        const key = name.split('.')[1]

        if (req.session.data.filters && req.session.data.filters[key]) {
          const current = req.session.data.filters[key]

          if (Array.isArray(current)) {
            const updated = current.filter(item => item !== value)

            if (updated.length) {
              req.session.data.filters[key] = updated
            } else {
              delete req.session.data.filters[key]
            }
          } else if (current === value) {
            delete req.session.data.filters[key]
          }

          if (req.session.data.filters && Object.keys(req.session.data.filters).length === 0) {
            delete req.session.data.filters
          }
        }
      } else if (req.session.data[name]) {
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
    }

    res.redirect('/femerge')
  })

  //FE ONLY SCHOOLS OPTION B TEACHING AND SCHOOL JOBS

  router.get('/jobsfeschools', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/index_schools', {
      jobs
    })
  })


  //FE PROTOTYPE WORK

  router.get('/fe', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/indexfework', {
      jobs
    })
  })

  router.get('/fe/search-for-a-teaching-job', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/search-for-a-teaching-job', {
      jobs
    })
  })

  router.get('/fe/location', (req, res) => {
    let location = _.get(req, 'session.data.feLocation') || {
      organisation: 'Northbrook College',
      campus: 'Worthing Campus',
      address: 'Littlehampton Road, Worthing, BN12 6NU',
      manualOverride: 'No',
      overrideAddress: ''
    }

    res.render('jobs/fe/location-edit', {
      location,
      errors: {}
    })
  })

  router.post('/fe/location', (req, res) => {
    const submittedLocation = _.get(req, 'body.feLocation', {})
    const existingLocation = _.get(req, 'session.data.feLocation') || {
      organisation: 'Northbrook College',
      campus: 'Worthing Campus',
      address: 'Littlehampton Road, Worthing, BN12 6NU',
      manualOverride: 'No',
      overrideAddress: ''
    }
    const overrideAddress = (submittedLocation.address || '').trim()

    req.session.data.feLocation = {
      organisation: existingLocation.organisation || 'Northbrook College',
      campus: existingLocation.campus || 'Worthing Campus',
      address: overrideAddress || existingLocation.address || 'Littlehampton Road, Worthing, BN12 6NU',
      manualOverride: overrideAddress ? 'Yes' : 'No',
      overrideAddress: overrideAddress
    }

    res.redirect('/femerge')
  })

  router.get('/fe/location/review', (req, res) => {
    res.redirect('/femerge')
  })

  router.get('/fe/job-title', (req, res) => {
    res.render('jobs/fe/job-title', {
      job: _.get(req, 'session.data.feJob') || {
        title: ''
      }
    })
  })

  router.post('/fe/job-title', (req, res) => {
    const title = _.get(req, 'body.feJob.title', '').trim()

    if (!title) {
      return res.status(400).render('jobs/fe/job-title', {
        job: {
          title
        },
        errors: {
          title: 'Enter a job title'
        }
      })
    }

    req.session.data.feJob = {
      ...(_.get(req, 'session.data.feJob') || {}),
      title
    }

    res.redirect('/fe/subjects')
  })

  router.get('/fe/subjects', (req, res) => {
    res.render('jobs/fe/subjects', {
      job: {
        subjectSearch: '',
        subjects: [],
        ...(_.get(req, 'session.data.feJob') || {})
      },
      subjects: feSubjectItems
    })
  })

  router.post('/fe/subjects', (req, res) => {
    const subjectSearch = _.get(req, 'body.feJob.subjectSearch', '').trim()
    const validSubjectIds = new Set(feSubjectItems.map(subject => subject.value))
    const submittedSubjects = _.castArray(_.get(req, 'body.feJob.subjects', []))
      .filter(subject => validSubjectIds.has(subject))
    const normalisedSubjectSearch = subjectSearch.toLowerCase()
    const selectedSubjectMatchesSearch = submittedSubjects.some(subject =>
      subject.toLowerCase().includes(normalisedSubjectSearch)
    )

    if (!submittedSubjects.length || (subjectSearch && !selectedSubjectMatchesSearch)) {
      return res.status(400).render('jobs/fe/subjects', {
        job: {
          ...(_.get(req, 'session.data.feJob') || {}),
          subjectSearch,
          subjects: submittedSubjects
        },
        subjects: feSubjectItems,
        errors: {
          subjects: 'Select a subject from the list, or leave this blank'
        }
      })
    }

    req.session.data.feJob = {
      ...(_.get(req, 'session.data.feJob') || {}),
      subjectSearch,
      subjects: submittedSubjects
    }

    res.redirect('/fe/location')
  })

  //FE HYBRID ALERT WORK

  router.get('/fealert', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/jobalert_fe', {
      jobs
    })
  })

  //FE HOME WORK

  router.get('/fehome', (req, res) => {
    let jobs = req.session.data.jobs.filter(job => job.status == 'Active')
    res.render('jobs/fe/homefe', {
      jobs,
      locationOptions: getHomepageLocationOptions()
    })
  })



}
