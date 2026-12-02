/**
 * Mirrors jobs/search/filter.njk listing rules for server-side counts (mobile results-first).
 */

function asFilterString (value) {
  if (value == null || value === '') return ''
  if (Array.isArray(value)) return value.join(' ')
  return String(value)
}

function activeFilterCount (data) {
  let count = 0
  if (asFilterString(data['filter-role'])) count++
  if (asFilterString(data['filter-phase'])) count++
  if (asFilterString(data['filter-suitability'])) count++
  if (asFilterString(data['filter-workingPatterns'])) count++
  if (asFilterString(data['filter-keyStages'])) count++
  if (asFilterString(data['filter-quick'])) count++
  if (asFilterString(data['filter-international'])) count++
  if (asFilterString(data['filter-access'])) count++
  if (asFilterString(data['filter-pay'])) count++
  return count
}

function countJobFilterMatches (job, data) {
  let countOfJobMatch = 0
  const filterRole = asFilterString(data['filter-role'])
  const filterPhase = asFilterString(data['filter-phase'])
  const filterSuitability = asFilterString(data['filter-suitability'])
  const filterPatterns = asFilterString(data['filter-workingPatterns'])
  const filterStages = asFilterString(data['filter-keyStages'])
  const filterQuick = asFilterString(data['filter-quick'])
  const filterInternational = asFilterString(data['filter-international'])
    ? 'Skilled Worker visas can be sponsored'
    : '' // matches filter.njk when filter-international is set
  const filterAccess = asFilterString(data['filter-access'])
  const filterPay = asFilterString(data['filter-pay'])

  const jobECT =
    job.isRoleSuitableForEarlyCareeerTeachers === 'Yes'
      ? ' Suitable for ECTs '
      : job.isRoleSuitableForEarlyCareeerTeachers === 'No'
        ? ' Not suitable for ECTs '
        : ''
  const jobQuick = job.isUsingApplicationForm === 'Yes' ? ' Apply online ' : 'No'
  const jobPay = (job.salaryDetails || []).join(', ')

  if (filterRole) {
    if (job.hybrid === 'Yes') {
      const roles = Array.isArray(job.role) ? job.role : [job.role]
      const found = roles.some(role => role && filterRole.includes(role))
      if (found) countOfJobMatch++
    } else if (job.role && filterRole.includes(job.role)) {
      countOfJobMatch++
    }
  }

  if (filterPhase && job.phase && filterPhase.includes(job.phase)) countOfJobMatch++
  if (filterSuitability && jobECT && filterSuitability.includes(jobECT.trim())) countOfJobMatch++
  if (filterPatterns && job.workingPatterns && filterPatterns.includes(job.workingPatterns)) {
    countOfJobMatch++
  }
  if (filterStages && job.keyStages && filterStages.includes(job.keyStages)) countOfJobMatch++
  if (filterQuick && jobQuick && filterQuick.includes(jobQuick.trim())) countOfJobMatch++
  if (filterInternational && job.sponsorship && filterInternational.includes(String(job.sponsorship))) {
    countOfJobMatch++
  }
  if (filterPay && jobPay && filterPay.includes(jobPay)) countOfJobMatch++

  if (filterAccess) {
    let accessMatch = false
    if (
      filterAccess.includes('Suitable for applicants with disabilities') &&
      job.suitableForDisabledApplicants === 'Yes'
    ) {
      accessMatch = true
    }
    if (filterAccess.includes('Workplace adjustments available') && job.workplaceAdjustments === 'Yes') {
      accessMatch = true
    }
    if (accessMatch) countOfJobMatch++
  }

  return countOfJobMatch
}

function jobPassesRadius (job, data) {
  const useRadius = data.radius && data.radius !== 'updated'
  if (!data.location || !useRadius) return true
  const limit = Number(data.radius)
  if (Number.isNaN(limit)) return true
  return job.distance <= limit
}

function isJobListed (job, data) {
  const filtersActive = activeFilterCount(data)
  if (filtersActive !== countJobFilterMatches(job, data)) return false
  if (job._keywordHit === false) return false
  return jobPassesRadius(job, data)
}

function countListedJobs (jobs, data) {
  if (!Array.isArray(jobs)) return 0
  return jobs.reduce((total, job) => total + (isJobListed(job, data) ? 1 : 0), 0)
}

function resultsFirstFromQuery (query) {
  if (!query) return true
  if (Object.prototype.hasOwnProperty.call(query, 'search-controls-first')) return false
  if (query['results-first'] === 'false') return false
  return true
}

module.exports = {
  activeFilterCount,
  countListedJobs,
  isJobListed,
  resultsFirstFromQuery
}