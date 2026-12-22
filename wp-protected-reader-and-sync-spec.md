# Punjab Lok Lehar — WordPress Protected Reader, Security Headers & Live Auto-Sync Spec

This blueprint complements your upgraded standalone HTML preview (`punjabloklehar-2016-rebuilt-functional.html`) for production deployment on **punjabloklehar.org**.

## 1. True Server-Side View-Only Book Protection

Browser-side restrictions (disabled right-click, blocked `Ctrl+S`/`Ctrl+P`, watermark overlays, sandboxed viewer) deter casual saving. To prevent network-level downloads of raw PDFs on WordPress:

1. **Store source PDFs outside `public_html`** (for example, `/var/pll_private_books/`). Never upload protected books to `/wp-content/uploads/`.
2. **Pre-render pages to WebP images** using Imagick or Ghostscript:
   ```bash
   pdftoppm -png -r 140 book.pdf /var/pll_private_books/pages/book-id/p
   ```
3. **Serve pages only through a signed, expiring REST endpoint** (`wp-content/mu-plugins/pll-protected-reader.php`):
   ```php
   <?php
   define('PLL_READER_SECRET', getenv('PLL_READER_SECRET') ?: 'CHANGE_IN_WP_CONFIG');

   add_action('rest_api_init', function () {
     register_rest_route('pll/v1', '/reader/(?P<id>[a-zA-Z0-9_-]+)/page/(?P<p>\d+)', [
       'methods' => 'GET',
       'permission_callback' => '__return_true',
       'callback' => function (WP_REST_Request $req) {
         $token = sanitize_text_field($req->get_param('t'));
         $exp   = (int) $req->get_param('e');
         $id    = $req->get_param('id');
         $page  = max(1, (int) $req->get_param('p'));
         if ($exp < time()) {
           return new WP_Error('expired', 'Reader token expired', ['status' => 403]);
         }
         $sig = hash_hmac('sha256', "$id:$page:$exp", PLL_READER_SECRET);
         if (!hash_equals($sig, $token)) {
           return new WP_Error('forbidden', 'Invalid token', ['status' => 403]);
         }
         $imgPath = "/var/pll_private_books/pages/{$id}/p-{$page}.webp";
         if (!file_exists($imgPath)) {
           return new WP_Error('missing', 'Page not found', ['status' => 404]);
         }
         header('Content-Type: image/webp');
         header('Content-Disposition: inline; filename="view.webp"');
         header('Cache-Control: private, no-store, no-cache, must-revalidate');
         header('X-Content-Type-Options: nosniff');
         header('X-Frame-Options: SAMEORIGIN');
         readfile($imgPath);
         exit;
       }
     ]);
   });
   ```

## 2. Production Security Headers (`.htaccess` / Nginx)

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

## 3. Live YouTube & Facebook Auto-Sync (WP-Cron)

Never store API keys inside HTML or GitHub. Add them to `wp-config.php`:

```php
define('PLL_YOUTUBE_API_KEY', getenv('PLL_YOUTUBE_API_KEY'));
define('PLL_YOUTUBE_CHANNEL_ID', 'YOUR_CHANNEL_ID');
define('PLL_META_PAGE_TOKEN', getenv('PLL_META_PAGE_TOKEN'));
define('PLL_META_PAGE_ID', 'PunjabLokLehar');
```

Schedule a twice-daily `wp_schedule_event(time(), 'twicedaily', 'pll_sync_social_feeds')` job that:
- Fetches recent uploads from `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=...&order=date&type=video&key=...`
- Fetches recent videos/posts from `https://graph.facebook.com/v20.0/{page_id}/posts?fields=id,message,created_time,permalink_url,full_picture&access_token=...`
- Creates or updates draft/published WordPress custom post type entries (`pll_video` / `pll_post`) with Polylang language tags (`en_US` / `pa_PK`).
