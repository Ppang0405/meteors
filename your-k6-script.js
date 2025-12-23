// Creator: WebInspector 537.36

import { sleep, group, check } from 'k6'
import http from 'k6/http'

export const options = {
  // Option 1: Fixed iterations (1 million total requests)
  iterations: 1000000,
  vus: 100, // 100 virtual users
  
  // Option 2: Rate-based (uncomment to use instead)
  // scenarios: {
  //   constant_request_rate: {
  //     executor: 'constant-arrival-rate',
  //     rate: 1000, // 1000 requests per second
  //     timeUnit: '1s',
  //     duration: '1000s', // 1M requests at 1k/sec = 1000 seconds
  //     preAllocatedVUs: 100,
  //     maxVUs: 500,
  //   },
  // },
  
  // Thresholds for success criteria
  thresholds: {
    http_req_failed: ['rate<0.01'], // Less than 1% errors
    http_req_duration: ['p(95)<5000'], // 95% of requests < 5s
  },
}

export default function main() {
  let response

  group('page_1 - https://jade-bunny-184e5e.netlify.app/', function () {
    // Load index.html
    response = http.get('https://jade-bunny-184e5e.netlify.app/', {
      headers: {
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.9',
        'cache-control': 'max-age=0',
        // Removed: 'if-none-match' (causes 304 cached responses)
        priority: 'u=0, i',
        'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'document',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-site': 'none',
        'sec-fetch-user': '?1',
        'upgrade-insecure-requests': '1',
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      },
    })
    check(response, { 'index.html loaded': (r) => r.status === 200 })
    
    // REMOVED: Netlify analytics script (not needed for load testing)
    // response = http.get('https://jade-bunny-184e5e.netlify.app/.netlify/scripts/rum', {...})
    
    // Load main.html
    response = http.get('https://jade-bunny-184e5e.netlify.app/main.html', {
      headers: {
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.9',
        // Removed: 'if-none-match'
        priority: 'u=0, i',
        referer: 'https://jade-bunny-184e5e.netlify.app/',
        'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'iframe',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-site': 'same-origin',
        'upgrade-insecure-requests': '1',
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      },
    })
    check(response, { 'main.html loaded': (r) => r.status === 200 })
    
    // Load wasm_exec.js
    response = http.get('https://jade-bunny-184e5e.netlify.app/wasm_exec.js', {
      headers: {
        accept: '*/*',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.9',
        // Removed: 'if-none-match'
        priority: 'u=1',
        referer: 'https://jade-bunny-184e5e.netlify.app/main.html',
        'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'script',
        'sec-fetch-mode': 'no-cors',
        'sec-fetch-site': 'same-origin',
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      },
    })
    check(response, { 'wasm_exec.js loaded': (r) => r.status === 200 })
    
    // Load game.wasm (11MB file - this is the big one!)
    response = http.get('https://jade-bunny-184e5e.netlify.app/game.wasm', {
      headers: {
        accept: '*/*',
        'accept-encoding': 'gzip, deflate, br, zstd',
        'accept-language': 'en-US,en;q=0.9',
        // Removed: 'if-none-match'
        priority: 'u=1, i',
        referer: 'https://jade-bunny-184e5e.netlify.app/main.html',
        'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      },
    })
    check(response, { 'game.wasm loaded': (r) => r.status === 200 })
  })

  // REMOVED: Netlify analytics/RUM tracking
  // Don't spam Netlify's analytics service with load test data
  
  // Optional: Add small think time between iterations (remove for max speed)
  // sleep(0.1) // 100ms think time
}