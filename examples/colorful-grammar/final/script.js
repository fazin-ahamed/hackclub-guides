const wordpos = new WordPOS({
  dictPath: 'https://cdn.jsdelivr.net/npm/wordpos-web@1.0.2/dict'
})

$(document).ready(function () {
  function updateBackground() {
    let sentence = $('#sentence').val()
    if (!sentence.trim()) {
      $('body').css('background-color', 'red')
      return
    }

    wordpos.getPOS(sentence).then(function (types) {
      if ($('#sentence').val() !== sentence) return
      const color = (
        90 * types.verbs.length +
        30 * types.adverbs.length +
        45 * types.nouns.length +
        60 * types.adjectives.length +
        15 * types.rest.length
      ) % 360

      $('body').css('background-color', `hsl(${color}, 100%, 50%)`)
    })
  }
  updateBackground()
  $('#sentence').on('input', updateBackground)
})
