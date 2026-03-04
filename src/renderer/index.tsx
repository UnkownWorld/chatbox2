import { SplashScreen } from '@capacitor/splash-screen'
import '@mantine/core/styles.css'
import '@mantine/spotlight/styles.css'
import * as Sentry from '@sentry/react'
import { RouterProvider } from '@tanstack/react-router'
import { useAtomValue } from 'jotai'
import 'photoswipe/dist/photoswipe.css'
import { StrictMode, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import i18n from './i18n'
import { getLogger } from './lib/utils'
import platform from './platform'
import reportWebVitals from './reportWebVitals'
import { router } from './router'
import './static/globals.css'
import './static/index.css'
import { initLogAtom, migrationProcessAtom } from './stores/atoms/utilAtoms'
import * as migration from './stores/migration'
import queryClient from './stores/queryClient'
import { CHATBOX_BUILD_PLATFORM, CHATBOX_BUILD_TARGET } from './variables'

const log = getLogger('index')

// ========== 调试日志 ==========
const DEBUG_TAG = '[ChatboxDebug]'
function debugLog(step: string, message: string = '') {
  const fullMsg = `${DEBUG_TAG} STEP ${step}: ${message}`
  console.log(fullMsg)
  log.info(fullMsg)
}
function debugError(step: string, error: any) {
  const fullMsg = `${DEBUG_TAG} ERROR STEP ${step}: ${error}`
  console.error(fullMsg, error)
  log.error(fullMsg, error)
}

debugLog('0', 'JS file loaded, imports completed')
debugLog('0.1', `CHATBOX_BUILD_TARGET=${CHATBOX_BUILD_TARGET}, CHATBOX_BUILD_PLATFORM=${CHATBOX_BUILD_PLATFORM}`)
debugLog('0.2', `platform.type=${platform.type}`)

// 按需加载 polyfill
import './setup/load_polyfill'

// Sentry 初始化
import './setup/sentry_init'

// 全局错误处理
import './setup/global_error_handler'

// GA4 初始化
import './setup/ga_init'

// 引入保护代码
import './setup/protect'
import { QueryClientProvider } from '@tanstack/react-query'
import { initLastUsedModelStore } from './stores/lastUsedModelStore'
import { initSettingsStore } from './stores/settingsStore'

// 开发环境下引入错误测试工具
// if (process.env.NODE_ENV === 'development') {
//   import('./utils/error-testing')
// }

// Token estimation system initialization (runs in all environments)
import('./setup/token_estimation_init')

// 引入移动端安全区域代码，主要为了解决异形屏幕的问题
if (CHATBOX_BUILD_TARGET === 'mobile_app' && CHATBOX_BUILD_PLATFORM === 'ios') {
  import('./setup/mobile_safe_area')
}

// ==========执行初始化==============
async function initializeApp() {
  debugLog('1', 'initializeApp() START')
  log.info('initializeApp')

  try {
    debugLog('2', 'Starting migration.migrate()...')
    // 数据迁移
    await migration.migrate()
    debugLog('3', 'migration.migrate() COMPLETED')
    log.info('migrate done')
  } catch (e) {
    debugError('3', e)
    log.error('migrate error', e)
    Sentry.captureException(e as Error)
  }

  debugLog('4', 'Importing storage_clear...')
  // 最后执行 storage 清理，清理不 block 进入UI
  import('./setup/storage_clear')

  debugLog('5', 'Importing mcp_bootstrap...')
  // 启动mcp服务器
  import('./setup/mcp_bootstrap')
  
  debugLog('6', 'initializeApp() END')
}

// ==========渲染节点==============

function InitPage() {
  const log = useAtomValue(initLogAtom)
  const [showLoadingLog, setShowLoadingLog] = useState(false)
  const migrationProcess = useAtomValue(migrationProcessAtom)

  return (
    <div className="flex flex-col items-center absolute top-0 left-0 w-full h-full">
      <p className="font-roboto font-normal opacity-40 mt-4 mb-2">
        {migrationProcess ? `Migrating...(${migrationProcess})` : 'loading...'}
      </p>
      <div className="">
        <div
          role="button"
          tabIndex={0}
          className="px-4 py-0 rounded-md cursor-pointer select-none text-sm text-blue-600"
          onClick={() => setShowLoadingLog(!showLoadingLog)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setShowLoadingLog(!showLoadingLog)
              e.preventDefault()
            }
          }}
        >
          {showLoadingLog ? 'Hide Loading Log' : 'Show Loading Log'}
        </div>
      </div>
      {/* 倒叙展示，能够看到最新的日志 */}
      {showLoadingLog && (
        <pre className="whitespace-pre-wrap flex-1 overflow-y-auto m-0 p-2">{[...log].reverse().join('\n')}</pre>
      )}
    </div>
  )
}

// initializeApp执行时间少于1s的话，将不会看到log
const tid = setTimeout(() => {
  debugLog('7', 'Timeout callback - rendering InitPage')
  ReactDOM.createRoot(document.getElementById('log-root') as HTMLElement).render(
    <StrictMode>
      <ErrorBoundary>
        <InitPage />
      </ErrorBoundary>
    </StrictMode>
  )
  debugLog('8', `Checking platform.type=${platform.type} for SplashScreen.hide`)
  if (platform.type === 'mobile') {
    debugLog('9', 'Calling SplashScreen.hide() from timeout')
    SplashScreen.hide().then(() => {
      debugLog('9.1', 'SplashScreen.hide() SUCCESS')
    }).catch((e) => {
      debugError('9.1', e)
    })
  }
}, 1000)

debugLog('10', 'Starting initializeApp()...')

// 等待初始化完成后再渲染
initializeApp()
  .catch((e) => {
    // 初始化中的各个步骤已经捕获了错误，这里防止未来添加未捕获的逻辑
    debugError('11', e)
    Sentry.captureException(e)
    log.error('initializeApp error', e)
  })
  .finally(async () => {
    debugLog('12', 'initializeApp finally block - clearing timeout')
    clearTimeout(tid)

    debugLog('13', 'Starting initSettingsStore() and initLastUsedModelStore()...')
    
    // 添加超时保护
    const timeoutPromise = new Promise<null>((_, reject) => {
      setTimeout(() => reject(new Error('Store initialization timeout after 15s')), 15000)
    })
    
    try {
      const [settings] = await Promise.race([
        Promise.all([initSettingsStore(), initLastUsedModelStore()]),
        timeoutPromise
      ]) as [any, any]
      
      debugLog('14', 'Stores initialized successfully')
      debugLog('15', `Settings language: ${settings?.language}`)

      i18n.changeLanguage(settings.language)
      debugLog('16', 'Language changed')
    } catch (e) {
      debugError('13-14', e)
      debugLog('14-fallback', 'Using default settings due to error/timeout')
    }
    
    // 初始化完成，可以开始渲染
    debugLog('17', 'Rendering main app to #root...')
    try {
      ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
        <StrictMode>
          <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
              <RouterProvider router={router} />
            </QueryClientProvider>
          </ErrorBoundary>
        </StrictMode>
      )
      debugLog('18', 'Main app rendered successfully')
    } catch (e) {
      debugError('17-18', e)
    }

    debugLog('19', `Checking platform.type=${platform.type} for SplashScreen.hide`)
    if (platform.type === 'mobile') {
      debugLog('20', 'Calling SplashScreen.hide() from finally')
      SplashScreen.hide().then(() => {
        debugLog('20.1', 'SplashScreen.hide() SUCCESS')
      }).catch((e) => {
        debugError('20.1', e)
      })
    }
    
    debugLog('21', 'Hiding HTML splash-screen...')
    const el = document.querySelector('.splash-screen')
    if (el) {
      el.addEventListener('animationend', () => {
        el.parentNode?.removeChild(el)
        debugLog('22', 'HTML splash-screen removed')
      })
      el.classList.add('splash-screen-fade-out')
    } else {
      debugLog('21.1', 'No .splash-screen element found')
    }

    if (window?.navigator?.storage) {
      navigator.storage?.persisted().then((persisted) => {
        if (!persisted) {
          navigator.storage?.persist()
        }
      })
    }
    
    debugLog('23', 'App initialization FULLY COMPLETED')
  })

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
