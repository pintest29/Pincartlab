# PinCart Lab — Pinterest Tag test store

A static, GitHub Pages-ready storefront for testing a retail flow: catalog browsing, product views, cart events, checkout, and a no-payment test order.

## Included interactions

| Store action | Event recorded in the on-page log | Payload highlights |
| --- | --- | --- |
| Page load | `pagevisit` | page name |
| Filter catalog | `viewcategory` | selected category |
| Open product | `viewitem` | product ID, name, price |
| Add item | `addtocart` | item data, price, currency |
| Decrease / remove | `removefromcart` | item data, price, currency |
| Start checkout | `checkout` | cart contents, total |
| Place test order | `checkout` | test order ID, cart contents, total |

## Configure the Pinterest browser tag

1. Open `script.js`.
2. Set `PINTEREST_TAG_ID` to the Tag ID for your test account:

```js
const PINTEREST_TAG_ID = 'YOUR_TAG_ID';
```

3. Push to GitHub Pages and use the page normally. When the setting is blank, the event log still works locally but no browser-tag call is made.

## Configure a Conversions API proxy (optional)

GitHub Pages is a static host. It **must not** contain a Pinterest API access token or any other secret. To send server-side Conversions API events:

1. Deploy a server-side endpoint (for example, a secure Cloudflare Worker, serverless function, or internal test service).
2. Keep the Pinterest access token only in that endpoint's secret store.
3. Set the public proxy URL in `script.js`:

```js
const CONVERSION_API_PROXY_URL = 'https://your-secure-service.example/events';
```

The site sends a JSON request to that endpoint with `event_name`, `event_time`, and `custom_data`. Your proxy should authenticate to Pinterest and forward the event in the format required by your Pinterest API implementation.

## Publish to GitHub Pages

1. Create a new GitHub repository, then upload all files in this folder.
2. Push them to the `main` branch.
3. Go to **Settings → Pages** and select **GitHub Actions** as the source.
4. The included workflow deploys the site after each push.

## Important

This is a test implementation. The generated customer information in the checkout form is not sent to Pinterest by this frontend. Do not add access tokens, personally identifiable data, or production checkout credentials to this repository.
