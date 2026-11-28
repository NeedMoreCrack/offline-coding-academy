import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export type NetworkState = 'checking' | 'online' | 'offline' | 'unreachable'
export const NETWORK_MARKER = 'oca-network-probe-v1'

// This checks reachability of the site's static origin, not the entire Internet.
export function useNetworkStatus() {
  const state = ref<NetworkState>('checking')
  const checkedAt = ref('')
  const detail = ref('尚未完成連線檢查')
  let active: AbortController | undefined
  let sequence = 0
  let interval: ReturnType<typeof setInterval> | undefined
  let disposed = false
  const label = computed(() => ({ checking: '檢查中', online: '線上', offline: '離線', unreachable: '網站無法連線' })[state.value])
  function finish(next: NetworkState, message: string) {
    state.value = next
    detail.value = message
    checkedAt.value = new Date().toLocaleTimeString('zh-TW', { hour12: false })
  }
  async function refresh() {
    if (disposed) return
    const id = ++sequence
    active?.abort()
    if (!navigator.onLine) {
      finish('offline', '瀏覽器回報網路已中斷')
      return
    }
    const controller = new AbortController()
    active = controller
    state.value = 'checking'
    const timeout = setTimeout(() => controller.abort(), 5000)
    try {
      const url = new URL('network-check.txt', new URL('./', location.href))
      url.searchParams.set('_oca', `${Date.now()}-${id}`)
      const response = await fetch(url, { cache: 'no-store', signal: controller.signal, redirect: 'error' })
      if (!response.ok || (await response.text()).trim() !== NETWORK_MARKER) throw new Error('非預期的探測回應')
      if (!disposed && id === sequence) finish('online', '已確認可連線至本站')
    } catch {
      if (!disposed && id === sequence) finish(navigator.onLine ? 'unreachable' : 'offline', '本站連線失敗或逾時；快取功能仍可使用')
    } finally {
      clearTimeout(timeout)
      if (active === controller) active = undefined
    }
  }
  const visibility = () => { if (document.visibilityState === 'visible') void refresh() }
  const tick = () => { if (document.visibilityState === 'visible' && !active) void refresh() }
  onMounted(() => {
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', visibility)
    interval = setInterval(tick, 20000)
    void refresh()
  })
  onBeforeUnmount(() => {
    disposed = true
    ++sequence
    active?.abort()
    clearInterval(interval)
    window.removeEventListener('online', refresh)
    window.removeEventListener('offline', refresh)
    window.removeEventListener('focus', refresh)
    document.removeEventListener('visibilitychange', visibility)
  })
  return { state, label, checkedAt, detail, refresh }
}
