# Cozy Mind Library: Shopify theme

The Shopify version of The Cozy Mind Co. website. It keeps the prototype's design (enchanted library homepage, five doors, parchment pages) and runs on Shopify's own cart, checkout, customer accounts and email.

This branch (`shopify-theme`) holds only the theme. The `main` branch keeps the static prototype on GitHub Pages until launch.

## Install

1. In Shopify admin, go to **Online Store → Themes → Add theme → Connect from GitHub**.
2. Pick `kamz1024/cozymindco` and the `shopify-theme` branch. Shopify keeps the theme in sync with this branch.
3. Preview it, then **Publish** when the store is ready.

## One-time store setup

### Collections (Products → Collections)

| Collection | Handle | Theme template |
| --- | --- | --- |
| Shop | `shop` | Default collection |
| Workshops | `workshops` | `collection.workshops` |
| Inner Growth | `inner-growth` | `collection.inner-growth` |
| Retreats | `retreats` | `collection.retreats` |

The five homepage doors link to these handles and to the page `community`.

### Pages (Online Store → Pages)

| Page | Handle | Template |
| --- | --- | --- |
| Community & Connection | `community` | `page.community` |
| Contact us | `contact` | `page.contact` |
| FAQ | `faq` | `page.faq` |
| Links | `links` | `page.links` |
| About us & our story | `about` | Default page |

The Links page is the link-in-bio page (website, Instagram, WhatsApp group). Shopify serves it at `/pages/links`; add a redirect from `/links` to `/pages/links` under **Content → Menus → URL redirects** to get the short address. Edit its buttons in the theme editor.

Policies (shipping, returns, privacy, terms) go in **Settings → Policies**; Shopify links them at checkout. Workshop, retreat, digital product and disclaimer policies are ordinary pages.

### Product metafields (Settings → Custom data → Products)

Create these definitions before importing products.

| Name | Namespace and key | Type |
| --- | --- | --- |
| Event date | `event.date` | Date |
| Start time | `event.start_time` | Single line text |
| End time | `event.end_time` | Single line text |
| Format | `event.mode` | Single line text (In person / Online) |
| Location | `event.location` | Single line text |
| Host | `event.host` | Single line text |
| Capacity | `event.capacity` | Integer |
| Retreat start | `retreat.start_date` | Date |
| Retreat end | `retreat.end_date` | Date |
| Destination | `retreat.destination` | Single line text |
| Retreat kind | `retreat.kind` | Single line text |
| Deposit note | `retreat.deposit_note` | Single line text |
| Itinerary | `retreat.itinerary` | Multi-line text, one line per stop: `Day 1 \| What happens` |
| Included | `retreat.included` | Multi-line text, one item per line |
| Not included | `retreat.not_included` | Multi-line text, one item per line |

### Menus (Online Store → Navigation)

- `main-menu`: Shop, Workshops, Inner Growth, Retreats, Community, Our Story
- `footer`: About, Contact, FAQ, Your account, Search
- `policies`: the policy pages
- `shop-paper-goods`, `shop-gifts`, `shop-digital`: the shop's category lists. Link each item to a tag inside the Shop collection, for example `/collections/shop/journals`.

### How each door works

- **Shop:** normal products. Tag `digital` for downloads (use Shopify's free Digital Downloads app to attach files), `limited` and `seasonal` for badges, `personalised` to show a foil name field, and `personalisation-required` to make it required.
- **Workshops:** one product per session in the Workshops collection. Inventory is the number of places, so a workshop sells out when full. The page shows a calendar from `event.date`. Sold-out sessions show a waiting list form that emails you through the contact form.
- **Retreats:** one product per retreat, one variant per package. If a deposit app such as Downpay is installed, its payment options appear on the product page automatically (selling plans).
- **Community:** each join form creates a subscribed customer tagged `community` plus the circle's tag (`booklovers`, `journalling`, `writers`). Use those tags as segments in Shopify Email.
- **Newsletter:** signups become subscribed customers tagged `newsletter`.

## Checks

`theme-check` passes with only advisory notes about Google Fonts being loaded from Google.
