/// <reference types="vite/client" />

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

async function prepareOffline(status: HTMLElement) {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    status.textContent = 'この環境ではオフラインで使用できません。';
    return;
  }
  const failed = '準備に失敗しました。接続を確認して再読み込みしてください。';
  try {
    const registration = await navigator.serviceWorker.register(new URL('./sw.js', document.baseURI), {
      scope: './',
      updateViaCache: 'none',
    });
    // Follow our own registration. A parent site's active worker could
    // otherwise resolve navigator.serviceWorker.ready before our first install.
    const worker = registration.active ?? registration.installing ?? registration.waiting;
    if (!worker) {
      status.textContent = failed;
      return;
    }
    function update() {
      if (registration.active?.state === 'activated') {
        status.textContent = 'オフライン使用可';
        status.dataset.ready = '';
      } else if (worker?.state === 'redundant') {
        status.textContent = failed;
        delete status.dataset.ready;
      }
    }
    worker.addEventListener('statechange', update);
    update();
  } catch {
    status.textContent = failed;
  }
}

export function setupInstall(): void {
  if (!import.meta.env.PROD) return;
  document.getElementById('appInstall')!.hidden = false;
  void prepareOffline(document.getElementById('offlineStatus')!);
  const button = document.querySelector<HTMLButtonElement>('#installApp')!;
  const hint = document.getElementById('installHint')!;
  const standalone = matchMedia('(display-mode: standalone)');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  hint.textContent = ios
    ? 'Safari の共有メニューから「ホーム画面に追加」を選べます。'
    : '対応ブラウザではメニューからアプリをインストールできます。';
  let installed = Boolean((navigator as Navigator & {standalone?: boolean}).standalone);
  let pending: InstallPrompt | undefined;
  function refresh() {
    const hide = installed || standalone.matches;
    button.hidden = hide || !pending;
    hint.hidden = hide || !!pending;
  }
  standalone.addEventListener('change', refresh);
  window.addEventListener('appinstalled', () => {
    installed = true;
    pending = undefined;
    refresh();
  });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event as InstallPrompt;
    refresh();
  });
  button.addEventListener('click', async () => {
    if (!pending) return;
    const prompt = pending;
    pending = undefined;
    button.disabled = true;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') installed = true;
    } catch {
      hint.textContent = 'インストール画面を開けませんでした。ブラウザのメニューを確認してください。';
    } finally {
      button.disabled = false;
      refresh();
    }
  });
  refresh();
}
