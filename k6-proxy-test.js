// k6 Load Test via Cloudflare Worker Proxy

import { sleep, group, check } from 'k6'
import http from 'k6/http'

// Proxy configuration
const PROXY_URL = 'https://summer-cloud-87b2.truong-nguyen3.workers.dev/'
const TARGET_BASE = 'https://jade-bunny-184e5e.netlify.app'

// Helper function to build proxied URL
function proxyUrl(path) {
  const fullUrl = TARGET_BASE + path
  return `${PROXY_URL}?url=${encodeURIComponent(fullUrl)}`
}

export const options = {
  // Scenario-based config (no CLI --scenario flag exists)
  scenarios: {
    // Steady/production-safe load: 200 iters/sec (800 req/sec) over 5000s ≈ 1M requests
    steady: {
      executor: 'constant-arrival-rate',
      rate: 200,         // iterations per second (800 req/sec, 4 requests per iteration)
      timeUnit: '1s',    // per-second arrival rate
      duration: '5000s', // 5000s ≈ 83 min for ~1M requests (200 iters/sec * 5000s = 1M)
      preAllocatedVUs: 75,
      maxVUs: 300,
    },
    
    // Stress test (spike): for comparison/breaking point testing
    spike: {
      executor: 'constant-arrival-rate',
      rate: 1000,        // iterations per second
      timeUnit: '1s',
      duration: '60s',   // short burst to see where it breaks
      preAllocatedVUs: 200,
      maxVUs: 800,
    },
  },

  // Thresholds per resource
  thresholds: {
    http_req_failed: ['rate<0.05'], // Less than 5% errors (more lenient)
    'http_req_duration{resource:wasm}': ['p(95)<20000'],
    'http_req_duration{resource:html}': ['p(95)<10000'],
    'http_req_duration{resource:js}': ['p(95)<10000'],
  },
}

export default function main() {
  let response

  group('page_via_proxy', function () {
    // Load index.html through proxy
    response = http.get(proxyUrl('/'), {
      headers: {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-encoding': 'gzip, deflate, br',
        'accept-language': 'en-US,en;q=0.9',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      },
      tags: { resource: 'html' },
    })
    check(response, { 
      'index.html loaded via proxy': (r) => r.status === 200,
      'index.html has content': (r) => r.body && r.body.length > 0
    })
    
    // Load main.html through proxy
    response = http.get(proxyUrl('/main.html'), {
      headers: {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-encoding': 'gzip, deflate, br',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
        referer: proxyUrl('/'),
      },
      tags: { resource: 'html' },
    })
    check(response, { 'main.html loaded via proxy': (r) => r.status === 200 })
    
    // Load wasm_exec.js through proxy
    response = http.get(proxyUrl('/wasm_exec.js'), {
      headers: {
        accept: '*/*',
        'accept-encoding': 'gzip, deflate, br',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
        referer: proxyUrl('/main.html'),
      },
      tags: { resource: 'js' },
    })
    check(response, { 'wasm_exec.js loaded via proxy': (r) => r.status === 200 })
    
    // Tiny Range GET for game.wasm to avoid full 11MB download
    response = http.get(proxyUrl('/game.wasm'), {
      headers: {
        accept: '*/*',
        'accept-encoding': 'identity', // ensure raw bytes for predictable small range
        Range: 'bytes=0-1023',         // request first 1KB only
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
        referer: proxyUrl('/main.html'),
      },
      tags: { resource: 'wasm' },
    })
    check(response, {
      'game.wasm partial (200/206) via proxy': (r) => r.status === 206 || r.status === 200,
      'game.wasm Content-Range or small body': (r) => !!r.headers['Content-Range'] || (r.body && r.body.length <= 2048),
    })
  })

  // Add random delay to appear more human (1-3 seconds)
  sleep(Math.random() * 2 + 1)
}
