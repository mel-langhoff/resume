import "@hotwired/turbo-rails"
import "controllers"

// =========================
// BOTTLE APPEAR DELAY
// =========================

document.addEventListener("turbo:load", () => {
  const bottles = document.querySelectorAll(".bottle")

  bottles.forEach((bottle, index) => {
    bottle.classList.remove("show")

    setTimeout(() => {
      bottle.classList.add("show")
    }, 600 + index * 120 + Math.random() * 80)
  })

  const layer = document.getElementById("bottle-layer")

  if (layer) {
    layer.replaceChildren()
  }

  // Preload bottle images
  Object.values(window.assetPaths || {}).forEach(src => {
    const image = new Image()
    image.src = src
  })
})

// =========================
// VENDING MACHINE CLICK
// =========================

document.addEventListener("click", event => {
  const button = event.target.closest(".machine-btn")
  const layer = document.getElementById("bottle-layer")

  if (!button || !layer) return

  if (
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) return

  const key = button.dataset.key
  const url = button.href
  const src = window.assetPaths?.[key]

  if (!src) return

  event.preventDefault()

  // Prevent multiple launches
  if (layer.firstElementChild) return

  const bottle = new Image()

  bottle.className = "falling-bottle"
  bottle.style.visibility = "hidden"

  layer.appendChild(bottle)

  function navigate() {
    if (!bottle.isConnected) return

    bottle.remove()
    document.body.classList.remove("screen-hit")

    window.location.assign(url)
  }

  // Safety fallback if an image fails
  const timeout = setTimeout(navigate, 6000)

  bottle.onload = () => {
    clearTimeout(timeout)

    if (!bottle.isConnected) return

    launchBottle(bottle, navigate)
  }

  bottle.onerror = () => {
    clearTimeout(timeout)
    console.error("Bottle failed to load:", src)
    navigate()
  }

  bottle.src = src
})

// =========================
// RANDOM BOTTLE LAUNCH
// =========================

function launchBottle(bottle, navigate) {
  const machine = document.querySelector(".machine-img")

  if (!machine || !machine.naturalWidth) {
    navigate()
    return
  }

  const rect = machine.getBoundingClientRect()

  const ratio = Math.min(
    rect.width / machine.naturalWidth,
    rect.height / machine.naturalHeight
  )

  const machineWidth = machine.naturalWidth * ratio
  const machineHeight = machine.naturalHeight * ratio

  // Actual dispenser location
  const startX =
    rect.left + rect.width / 2 - machineWidth * 0.013

  const startY =
    rect.top + rect.height / 2 + machineHeight * 0.325

  const endX = window.innerWidth / 2
  const endY = window.innerHeight * 0.48

  // =========================
  // RANDOMIZE EVERYTHING
  // =========================

  const direction = Math.random() < 0.5 ? -1 : 1

  const spinDirection = Math.random() < 0.5 ? -1 : 1

  const rotations = Math.random() < 0.5 ? 360 : 720

  const finalTilt = Math.random() * 100 - 50

  const rotation = rotations * spinDirection + finalTilt

  const curve =
    direction * window.innerWidth * (0.05 + Math.random() * 0.12)

  const duration = 700 + Math.random() * 300

  const finalSize = Math.min(
    window.innerWidth * 0.7,
    window.innerHeight * 0.58,
    600
  )

  const initialScale = machineWidth * 0.07 / finalSize

  bottle.style.width = `${finalSize}px`
  bottle.style.visibility = "visible"

  // =========================
  // ANIMATE
  // =========================

  const animation = bottle.animate(
    [
      {
        left: `${startX}px`,
        top: `${startY}px`,
        transform: `
          translate(-50%, -50%)
          scale(${initialScale})
          rotate(90deg)
        `,
        opacity: 0,
        offset: 0
      },

      {
        left: `${startX}px`,
        top: `${startY}px`,
        transform: `
          translate(-50%, -50%)
          scale(${initialScale})
          rotate(90deg)
        `,
        opacity: 1,
        offset: 0.12
      },

      {
        left: `${endX + curve}px`,
        top: `${(startY + endY) / 2}px`,
        transform: `
          translate(-50%, -50%)
          scale(0.55)
          rotate(${rotation * 0.5}deg)
        `,
        opacity: 1,
        offset: 0.55
      },

      {
        left: `${endX}px`,
        top: `${endY}px`,
        transform: `
          translate(-50%, -50%)
          scale(1.08)
          rotate(${rotation}deg)
        `,
        opacity: 1,
        offset: 0.9
      },

      {
        left: `${endX}px`,
        top: `${endY}px`,
        transform: `
          translate(-50%, -50%)
          scale(1)
          rotate(${rotation}deg)
        `,
        opacity: 1,
        offset: 1
      }
    ],
    {
      duration: duration,
      easing: "ease-in-out",
      fill: "forwards"
    }
  )

  // =========================
  // SCREEN IMPACT
  // =========================

  animation.onfinish = () => {
    document.body.classList.add("screen-hit")

    setTimeout(() => {
      document.body.classList.remove("screen-hit")
    }, 200)

    // Give people time to read the bottle
    setTimeout(navigate, 600)
  }

  // Backup navigation
  setTimeout(navigate, duration + 1200)
}

// Clear bottles when using browser back button
window.addEventListener("pageshow", () => {
  document.getElementById("bottle-layer")?.replaceChildren()
})