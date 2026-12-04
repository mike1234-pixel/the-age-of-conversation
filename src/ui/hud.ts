/** Updates the plum pudding counter and progress bar in the status bar */
export const setPuddingCount = (count: number): void => {
  const counterEl = document.getElementById("plum-pudding-count")
  const progressEl = document.getElementById(
    "plum-puddings"
  ) as HTMLProgressElement | null

  if (counterEl) counterEl.textContent = count.toString()
  if (progressEl) progressEl.value = count
}
