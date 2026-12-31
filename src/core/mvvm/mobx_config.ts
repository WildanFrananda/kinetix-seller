import { configure } from "mobx"

let configured = false

function configureMobx(): void {
  if (configured) {
    return
  }

  configure({
    enforceActions: "always",
    computedRequiresReaction: true,
    reactionRequiresObservable: true
  })

  configured = true
}

export { configureMobx }
