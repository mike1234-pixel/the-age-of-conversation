import { PUDDINGS_TOTAL } from "../constants/gameplay"

export interface Result {
  name: string
  puddings: number
  score: number
  questions: number
}

interface Grade {
  grade: string
  note: string
}

export const gradeFor = (score: number, questions: number): Grade => {
  if (score === questions)
    return { grade: "A*", note: "Outstanding! You are a true scholar of the Age of Conversation." }
  if (score >= questions - 2) return { grade: "A", note: "Excellent work!" }
  if (score >= 2) return { grade: "B", note: "Good effort!" }
  return { grade: "C", note: "Keep practising!" }
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** The obligatory dramatic interstitial */
export const showNextDay = (result: Result): Promise<void> => {
  const { grade } = gradeFor(result.score, result.questions)
  const card = document.createElement("div")
  card.className = "next-day"
  card.innerHTML = `<p>THE NEXT DAY…</p><small hidden>Your History Exam result: <strong>${grade}</strong></small>`
  document.body.appendChild(card)

  return new Promise((resolve) => {
    window.setTimeout(() => {
      card.querySelector("small")!.hidden = false
    }, 2500)
    window.setTimeout(() => {
      card.remove()
      resolve()
    }, 6000)
  })
}

export const showCertificate = (result: Result): void => {
  const { grade, note } = gradeFor(result.score, result.questions)
  const date = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const overlay = document.createElement("div")
  overlay.className = "certificate-overlay"
  /** Every pudding recovered: the certificate is awarded in gold */
  const gold = result.puddings >= PUDDINGS_TOTAL
  overlay.innerHTML = `
    <div class="certificate print-target${gold ? " certificate-gold" : ""}">
      <span class="clipart clipart-tl" aria-hidden="true">📜</span>
      <span class="clipart clipart-tr" aria-hidden="true">🎓</span>
      <span class="clipart clipart-bl" aria-hidden="true">✒️</span>
      <span class="clipart clipart-br" aria-hidden="true">🍮</span>
      <h1 class="wordart">${gold ? "Gold Certificate of Achievement" : "Certificate of Achievement"}</h1>
      <p class="certificate-subtitle">The Age of Conversation: Words, Wit, &amp; The City (1996)</p>
      <p>This is to certify that</p>
      <p class="certificate-name">${escape(result.name)}</p>
      <p>did travel by TIME MACHINE to the City of London in the year 1775,
      did recover <strong>${result.puddings} of ${PUDDINGS_TOTAL}</strong> Plum Puddings,
      and did converse with</p>
      <p class="certificate-johnson">Dr Samuel Johnson</p>
      <p>answering <strong>${result.score} of ${result.questions}</strong> questions correctly at the first attempt.</p>
      ${
        gold
          ? `<p class="certificate-distinction">★ With Special Distinction ★<br /><span>Every plum pudding recovered</span></p>`
          : ""
      }
      <p class="certificate-grade">History Exam Result: <strong>${grade}</strong></p>
      <p class="certificate-note">${note}</p>
      <div class="certificate-footer">
        <div class="signature"><span class="signature-scrawl">The Historian</span><span>Signed</span></div>
        <div class="seal${gold ? " seal-gold" : ""}">Officially<br />Certified<br />★</div>
        <div class="signature"><span>${date}</span><span>Date</span></div>
      </div>
    </div>
    <div class="certificate-actions">
      <button type="button" class="win-button" data-action="print">🖨️ Print Certificate</button>
      <button type="button" class="win-button" data-action="restart">↻ Play Again</button>
    </div>`

  overlay.querySelector('[data-action="print"]')!.addEventListener("click", () => window.print())
  overlay.querySelector('[data-action="restart"]')!.addEventListener("click", () => location.reload())

  document.body.appendChild(overlay)
}
