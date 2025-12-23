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
  // Start small to test proxy behavior
  iterations: 100,
  vus: 10,
  
  // Relaxed thresholds for testing
  thresholds: {
    http_req_failed: ['rate<0.05'], // Less than 5% errors (more lenient)
    http_req_duration: ['p(95)<10000'], // 95% of requests < 10s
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
    })
    check(response, { 'wasm_exec.js loaded via proxy': (r) => r.status === 200 })
    
    // Load game.wasm through proxy (11MB file)
    response = http.get(proxyUrl('/game.wasm'), {
      headers: {
        accept: '*/*',
        'accept-encoding': 'gzip, deflate, br',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
        referer: proxyUrl('/main.html'),
      },
    })
    check(response, { 
      'game.wasm loaded via proxy': (r) => r.status === 200,
      'game.wasm size > 10MB': (r) => r.body && r.body.length > 10000000
    })
  })

  // Add random delay to appear more human (1-3 seconds)
  sleep(Math.random() * 2 + 1)
}
