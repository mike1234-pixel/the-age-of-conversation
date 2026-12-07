import { DefaultLoadingManager } from "three"
import { settings, saveSettings, type Quality, type TextSize, type TextSpeed } from "../state/persistence"
import { button, createWindow, element, showModal } from "./win"
import { showWorksheet } from "./worksheet"

const LOADING_CAPTIONS = [
  "Copying files…",
  "Installing graphics…",
  "Installing sounds…",
  "Installing program files…",
  "Updating system configuration…",
  "Registering components…",
]

const MINIMUM_INSTALL_MS = 3500

/**
 * An installer-style loading screen, driven by three.js's loading manager.
 * Waits for a click at the end, which also lets the browser play music.
 */
export const showLoadingScreen = (): Promise<void> => {
  const screen = element("div", "loading-screen")
  screen.append(
    element("h1", "setup-title", "The Age of Conversation Setup"),
  )

  const content = element("div", "installer")
  const caption = element("p", "installer-caption", LOADING_CAPTIONS[0])
  const file = element("p", "installer-file", "Preparing to install…")
  const bar = element("div", "win-progress")
  const fill = element("div", "win-progress-fill")
  bar.appendChild(fill)
  const percent = element("p", "installer-percent", "0%")
  content.append(caption, file, bar, percent)

  const { root } = createWindow({ title: "Installing", content, className: "installer-window" })
  screen.appendChild(root)
  document.body.appendChild(screen)

  const startedAt = performance.now()
  let real = 0
  let realDone = false

  DefaultLoadingManager.onProgress = (url, loaded, total) => {
    real = total ? loaded / total : 1
    file.textContent = `Copying: ${url.split("/").slice(-2).join("\\")}`
  }
  DefaultLoadingManager.onLoad = () => {
    real = 1
    realDone = true
  }

  return new Promise((resolve) => {
    let captionIndex = 0
    const captionTimer = window.setInterval(() => {
      captionIndex = (captionIndex + 1) % LOADING_CAPTIONS.length
      caption.textContent = LOADING_CAPTIONS[captionIndex]
    }, 900)

    const tick = () => {
      const timed = Math.min(1, (performance.now() - startedAt) / MINIMUM_INSTALL_MS)
      const progress = Math.min(timed, realDone ? 1 : Math.max(real, 0.02) * 0.98)
      fill.style.width = `${(progress * 100).toFixed(1)}%`
      percent.textContent = `${Math.floor(progress * 100)}%`

      if (progress < 1) {
        requestAnimationFrame(tick)
        return
      }

      window.clearInterval(captionTimer)
      caption.textContent = "Installation complete."
      file.textContent = "The Age of Conversation is ready to run."
      const begin = button({
        label: "Click here to begin",
        onClick: () => {
          screen.remove()
          resolve()
        },
      })
      begin.classList.add("installer-begin")
      content.appendChild(begin)
      begin.focus()
    }
    tick()
  })
}

/** The publisher's logo, with a spinning compact disc */
export const showSplash = (): Promise<void> => {
  const screen = element("div", "splash-screen")
  screen.append(
    element("div", "splash-disc"),
    element("p", "splash-publisher", "THE TIMES OF THE WORLD ON SUNDAY SCHOLASTIC SUPPLEMENT"),
    element("p", "splash-presents", "presents")
  )
  document.body.appendChild(screen)

  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timer)
      screen.classList.add("splash-out")
      window.setTimeout(() => {
        screen.remove()
        resolve()
      }, 500)
    }
    const timer = window.setTimeout(finish, 4000)
    screen.addEventListener("click", finish, { once: true })
  })
}

export interface TitleActions {
  canContinue: () => boolean
  onNewGame: () => void
  onContinue: () => void
  onDictionary: () => void
  onOptionsChanged: () => void
}

/** The title screen, over the live 3D street. Returns a function that hides it. */
export const showTitleScreen = (actions: TitleActions): (() => void) => {
  const screen = element("div", "title-screen")
  document.body.classList.add("on-title")
  document.body.classList.remove("booting") // the game behind can be seen now

  const heading = element("div", "title-heading")
  heading.append(
    element("h1", "wordart title-wordart", "The Age of Conversation"),
    element("p", "title-subtitle", "Words, Wit, & The City")
  )

  const menu = element("div", "title-menu")
  const render = () => {
    menu.replaceChildren(
      button({ label: "New Game", onClick: actions.onNewGame }),
      button({ label: "Continue", onClick: actions.onContinue, disabled: !actions.canContinue() }),
      button({ label: "Johnson's Dictionary", onClick: actions.onDictionary }),
      button({ label: "For Teachers", onClick: showWorksheet }),
      button({ label: "Options", onClick: () => showOptions(actions.onOptionsChanged) }),
      button({ label: "Quit", onClick: () => confirmQuit() })
    )
  }
  render()

  const { root: menuWindow } = createWindow({
    title: "Main Menu",
    content: menu,
    className: "title-menu-window",
  })

  const requirements = element("div", "requirements")
  requirements.append(element("strong", "", "MINIMUM SYSTEM REQUIREMENTS"))
  const list = element("ul")
  for (const line of [
    "IBM PC or 100% compatible",
    "Pentium II 266 MHz processor",
    "64 MB RAM",
    "Windows 98, Windows Me or Windows 2000",
    "8x CD-ROM drive",
    "SVGA graphics, 16-bit High Colour",
    "DirectX 7.0 (included on this CD-ROM)",
    "Sound Blaster or compatible sound card",
    "Mouse",
  ]) {
    list.appendChild(element("li", "", line))
  }
  requirements.appendChild(list)
  const { root: requirementsWindow } = createWindow({
    title: "README.TXT",
    content: requirements,
    className: "requirements-window",
  })

  screen.append(
    heading,
    menuWindow,
    requirementsWindow,
    element("p", "title-copyright", "© 2000 The Times of the World on Sunday Scholastic Supplement. All rights reserved.")
  )
  document.body.appendChild(screen)

  return () => {
    screen.remove()
    document.body.classList.remove("on-title")
  }
}

const radioGroup = <T extends string>(
  legend: string,
  name: string,
  options: [T, string][],
  current: T,
  onChange: (value: T) => void
): HTMLFieldSetElement => {
  const fieldset = element("fieldset", "win-fieldset")
  fieldset.appendChild(element("legend", "", legend))
  for (const [value, label] of options) {
    const wrapper = element("label", "win-radio")
    const input = element("input")
    input.type = "radio"
    input.name = name
    input.value = value
    input.checked = value === current
    input.addEventListener("change", () => onChange(value))
    wrapper.append(input, document.createTextNode(` ${label}`))
    fieldset.appendChild(wrapper)
  }
  return fieldset
}

export const showOptions = (onChange: () => void): Promise<void> => {
  const update = () => {
    saveSettings()
    onChange()
  }

  const content = element("div", "options")
  content.append(
    radioGroup<TextSpeed>(
      "Text Speed",
      "text-speed",
      [
        ["slow", "Slow"],
        ["normal", "Normal"],
        ["fast", "Fast"],
      ],
      settings.textSpeed,
      (value) => {
        settings.textSpeed = value
        update()
      }
    ),
    radioGroup<TextSize>(
      "Text Size",
      "text-size",
      [
        ["normal", "Normal"],
        ["large", "Large"],
        ["extraLarge", "Extra Large"],
      ],
      settings.textSize,
      (value) => {
        settings.textSize = value
        update()
      }
    ),
    radioGroup<Quality>(
      "Graphics Quality",
      "quality",
      [
        ["low", "Low (faster)"],
        ["high", "High"],
      ],
      settings.quality,
      (value) => {
        settings.quality = value
        update()
      }
    ),
    radioGroup<"on" | "off">(
      "Monitor Effect",
      "crt",
      [
        ["on", "On"],
        ["off", "Off"],
      ],
      settings.crt ? "on" : "off",
      (value) => {
        settings.crt = value === "on"
        update()
      }
    )
  )

  const volumeSlider = (legend: string, value: number, onInput: (value: number) => void) => {
    const fieldset = element("fieldset", "win-fieldset")
    fieldset.appendChild(element("legend", "", legend))
    const slider = element("input", "win-slider")
    slider.type = "range"
    slider.min = "0"
    slider.max = "100"
    slider.step = "5"
    slider.value = String(value)
    slider.setAttribute("aria-label", legend)
    slider.addEventListener("input", () => {
      onInput(Number(slider.value))
      update()
    })
    fieldset.appendChild(slider)
    return fieldset
  }

  content.append(
    volumeSlider("Music Volume", settings.musicVolume, (value) => (settings.musicVolume = value)),
    volumeSlider("Sound Effects Volume", settings.sfxVolume, (value) => (settings.sfxVolume = value)),
    radioGroup<"on" | "off">(
      "Voices",
      "voices",
      [
        ["on", "On"],
        ["off", "Off"],
      ],
      settings.voices ? "on" : "off",
      (value) => {
        settings.voices = value === "on"
        update()
      }
    )
  )

  return showModal((close) => ({
    title: "Options",
    content,
    className: "options-window",
    buttons: [{ label: "OK", onClick: close }],
  })).closed
}

const confirmQuit = () => {
  showModal((close) => ({
    title: "Quit",
    content: element("p", "", "Are you sure you want to quit The Age of Conversation?"),
    className: "confirm-window",
    buttons: [
      {
        label: "Yes",
        onClick: () => {
          close()
          showQuitScreen()
        },
      },
      { label: "No", onClick: close },
    ],
  }))
}

const showQuitScreen = () => {
  const screen = element("div", "quit-screen")
  screen.appendChild(element("p", "", "Thank you for playing The Age of Conversation."))
  screen.addEventListener("click", () => screen.remove(), { once: true })
  document.body.appendChild(screen)
}
