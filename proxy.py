import urllib.parse
import urllib.request

# Proxy URL (replace with your actual Worker URL)
proxy_url = "https://summer-cloud-87b2.truong-nguyen3.workers.dev/"

# Target URL (the website you want to fetch, e.g., Wikileaks)
target_url = "https://jade-bunny-184e5e.netlify.app/"

# Encode the target URL to make it safe for use in a query string
encoded_target_url = urllib.parse.quote(target_url, safe='')

# Construct the full proxy URL with the encoded target URL
full_url = f"{proxy_url}?url={encoded_target_url}"

# Make the request to the proxy
try:
    with urllib.request.urlopen(full_url) as response:
        # Read and print the response content
        content = response.read().decode('utf-8')
        print(content)
except Exception as e:
    print(f"Error: {e}")