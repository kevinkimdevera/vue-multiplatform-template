import { App } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { closeTopLayer, createSharedApp } from '@app/ui'
import '@app/ui/styles.css'
import { canUpdate, capacitorPlatform } from './platform'
import { keepUpdated } from './updates'

const native = Capacitor.isNativePlatform()

// Hash history keeps deep links working with the relative base Capacitor needs.
createSharedApp({ platform: capacitorPlatform, historyMode: 'hash' }).mount('#app')

// Installed apps take new web code from your own server (APP_URL). Live reload already has the newest,
// and a browser has no bundle to replace.
if (canUpdate) keepUpdated(`${__APP_URL__}/updates`)

// Android's back button closes a dialog, drawer or menu first, then goes back a page. On the first
// page it puts the app away, as Android's own apps do since 12, so it opens again where it was.
// Without this listener the WebView went back through every page, and closed on the first.
if (native) {
  void App.addListener('backButton', ({ canGoBack }) => {
    if (closeTopLayer()) return
    if (canGoBack) window.history.back()
    else void App.minimizeApp()
  })
}

// The page is drawn under the status and gesture bars (styles.css), so their icons must suit the
// app's theme, which can differ from the phone's: light icons on Dark, dark icons on Light.
if (native) {
  const root = document.documentElement
  const matchTheme = () =>
    void SystemBars.setStyle({
      style: root.classList.contains('dark') ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    }).catch(() => {})
  matchTheme()
  new MutationObserver(matchTheme).observe(root, { attributes: true, attributeFilter: ['class'] })
}
