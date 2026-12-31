import { makeAutoObservable, reaction } from "mobx"
import { DisposableBag } from "../../core/mvvm/disposable_bag"
import type { AppRoute } from "../../routes/app_route.type"
import { resolveAllowedRoute } from "../../routes/route_guard"
import type { RootStore } from "../root/root_store"

class BootstrapViewModel {
  activeRoute: AppRoute = { name: "sign_in" }
  readonly environment: string
  readonly runtimeMode: RootStore["config"]["mode"]
  readonly appVersion: string

  private readonly root: RootStore
  private readonly bag = new DisposableBag()

  constructor(root: RootStore) {
    this.root = root
    this.environment = root.config.environment
    this.runtimeMode = root.config.mode
    this.appVersion = root.config.appVersion
    makeAutoObservable<BootstrapViewModel, "root" | "bag" | "environment" | "runtimeMode" | "appVersion">(
      this,
      {
        root: false,
        bag: false,
        environment: false,
        runtimeMode: false,
        appVersion: false
      },
      { autoBind: true }
    )

    this.bag.add(
      reaction(
        () => ({
          role: this.root.sessionStore.role,
          requiresMfa: this.root.sessionStore.state.status === "mfa_pending"
        }),
        ({ role, requiresMfa }) => {
          this.syncAllowedRoute(role, requiresMfa)
        },
        { fireImmediately: true }
      )
    )
  }

  get sessionState(): RootStore["sessionStore"]["state"] {
    return this.root.sessionStore.state
  }

  async retrySession(): Promise<void> {
    await this.root.sessionStore.restore()
  }

  private syncAllowedRoute(role: RootStore["sessionStore"]["role"], requiresMfa: boolean): void {
    this.activeRoute = resolveAllowedRoute(this.activeRoute, role, requiresMfa)
  }

  dispose(): void {
    this.bag.dispose()
  }
}

export { BootstrapViewModel }
