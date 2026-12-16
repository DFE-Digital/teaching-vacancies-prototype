(function () {
  var textarea = document.getElementById('personalStatement')
  var countEl = document.getElementById('personal-statement-word-count')
  var liveEl = document.getElementById('personal-statement-status-live')
  if (!textarea || !countEl) return

  var announceTimer = null

  function wordCount (value) {
    var matches = String(value || '').match(/\S+/g)
    return matches ? matches.length : 0
  }

  function statusMessage (count) {
    return 'You have written ' + count + ' words. The word limit is 1,500 words. Schools and colleges typically expect personal statements to be 500 to 1,000 words.'
  }

  function updateVisibleCount () {
    countEl.textContent = String(wordCount(textarea.value))
  }

  function announceStatus () {
    if (!liveEl) return
    liveEl.textContent = statusMessage(wordCount(textarea.value))
  }

  textarea.addEventListener('input', function () {
    updateVisibleCount()
    window.clearTimeout(announceTimer)
    announceTimer = window.setTimeout(announceStatus, 1000)
  })

  updateVisibleCount()
})()
