export interface State {
  plumPuddingCount: number
  gameLoopRunning: boolean
  introductorySpeechComplete: boolean
  /** A dialogue box is open; the player cannot move */
  inConversation: boolean
  /** Boswell has agreed to present you to Dr Johnson */
  boswellApproved: boolean
  /** The ending has begun; the player cannot move ever again */
  gameComplete: boolean
}

export const state: State = {
  plumPuddingCount: 0,
  gameLoopRunning: false,
  introductorySpeechComplete: false,
  inConversation: false,
  boswellApproved: false,
  gameComplete: false,
}
