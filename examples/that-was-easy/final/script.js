function sayThatWasEasy() {
  var thatWasEasy = new Audio('that_was_easy.mp3')
  thatWasEasy.play()
}

$('#easy').on('click', sayThatWasEasy)

$(document).on('keydown', delegateKeypress)

function delegateKeypress(event) {
  if (event.key === ' ') {
    event.preventDefault()
    if (event.originalEvent.repeat) return
    $('#easy').trigger('click')
  }
}
