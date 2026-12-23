/**
 * Contact form endpoint: receives the portfolio's form and emails it to you.
 * Setup steps are in google-apps-script/README.md.
 *
 * What it guards against:
 *  - Header injection: line breaks and control characters never reach the subject or reply-to.
 *  - Spoofing: invisible and direction-overriding characters (which can disguise text) are removed.
 *  - Flooding: one message a minute per sender, no repeats, a cap per hour, and a reserve of
 *    Gmail's daily quota is always kept for you.
 *  - Bots: a hidden decoy field (hp) and the time the form was open (t) are checked; automated
 *    posts that fill the decoy or arrive too fast are dropped.
 *  - Oversized or malformed requests are dropped before they are parsed.
 *  - Mail is plain text only, so nothing a visitor types can run or render in your inbox.
 *  - The recipient is fixed here; nothing in a request can change it.
 *  - Replies never include internal errors, and permissions are the minimum (send mail only).
 *
 * Any language works: text is kept as Unicode (Arabic, Persian, Chinese, emoji...).
 */

var CONFIG = {
  // Always the account that owns this script. Never taken from the request.
  TO_EMAIL: Session.getEffectiveUser().getEmail(),
  SENDER_NAME: 'Portfolio contact form',
  MAX_BODY: 20000, // largest request accepted, in characters
  MAX_NAME: 100,
  MAX_EMAIL: 150,
  MAX_MESSAGE: 5000,
  MIN_FILL_MS: 3000, // a post that arrives sooner than this after the form opened is not a person
  SENDER_COOLDOWN_SEC: 60, // the same address can send once a minute
  REPEAT_BLOCK_SEC: 3600, // an identical message is ignored for an hour
  HOURLY_LIMIT: 20, // messages accepted per hour, from everyone together
  QUOTA_RESERVE: 10, // emails left untouched in Gmail's daily quota
  LOCK_WAIT_MS: 10000,
  SUBJECT_PREFIX: { ar: 'رسالة من الموقع — ', en: 'Message from your site — ' },
};

// Control characters (tab and new line are handled separately), and the invisible or
// direction-overriding ones used to disguise text. The joiners that Arabic, Persian and Indic
// scripts need (U+200C to U+200F) are kept.
var UNSAFE_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g;
var EMAIL_ANY = /^[^\s@<>(),;:"\[\]\\]+@[^\s@<>(),;:"\[\]\\]+\.[^\s@<>(),;:"\[\]\\]{2,}$/;
var EMAIL_ASCII = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents;
    if (typeof raw !== 'string' || !raw || raw.length > CONFIG.MAX_BODY) return reply('invalid');

    var data = parseJson(raw);
    if (!data) return reply('invalid');

    // The decoy field is filled in only by bots: answer "sent" and drop it, so they learn nothing
    if (data.hp) return reply();
    // The form reports how long it was open; a person needs a few seconds to write a message
    if (!(Number(data.t) >= CONFIG.MIN_FILL_MS)) return reply('invalid');

    var name = singleLine(data.name, CONFIG.MAX_NAME);
    var email = singleLine(data.email, CONFIG.MAX_EMAIL).toLowerCase();
    var message = multiLine(data.message, CONFIG.MAX_MESSAGE);
    var lang = data.lang === 'ar' ? 'ar' : 'en';

    if (!name || !message || !EMAIL_ANY.test(email)) return reply('invalid');
    if (!reserve(email, message)) return reply('limited');

    var options = { name: CONFIG.SENDER_NAME };
    if (EMAIL_ASCII.test(email)) options.replyTo = email; // pressing Reply answers the visitor

    MailApp.sendEmail(
      CONFIG.TO_EMAIL,
      CONFIG.SUBJECT_PREFIX[lang] + name,
      message + '\n\n— ' + name + '\n' + email + '\n[' + lang + ']',
      options
    );
    return reply();
  } catch (err) {
    console.error(err); // visible only to you, under Executions
    return reply('error');
  }
}

// Opening the web app address in a browser is a quick way to check it is deployed
function doGet() {
  return reply();
}

/**
 * Applies the limits and, if the message passes, records it so the next ones are checked against it.
 * Runs under a lock so two requests at the same moment cannot both slip through.
 */
function reserve(email, message) {
  if (MailApp.getRemainingDailyQuota() <= CONFIG.QUOTA_RESERVE) return false;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(CONFIG.LOCK_WAIT_MS)) return false;
  try {
    var cache = CacheService.getScriptCache();
    var sender = 's:' + digest(email);
    var repeat = 'm:' + digest(email + '\n' + message);
    var hour = 'h:' + Math.floor(Date.now() / 3600000);
    var count = Number(cache.get(hour)) || 0;

    if (cache.get(sender) || cache.get(repeat) || count >= CONFIG.HOURLY_LIMIT) return false;

    cache.put(sender, '1', CONFIG.SENDER_COOLDOWN_SEC);
    cache.put(repeat, '1', CONFIG.REPEAT_BLOCK_SEC);
    cache.put(hour, String(count + 1), 3700);
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** Text from the request, as one line: whitespace collapsed, unsafe characters removed, cut to size. */
function singleLine(value, max) {
  return cut(text(value).replace(/\s+/g, ' ').replace(UNSAFE_CHARS, ''), max).trim();
}

/** Text from the request, keeping its paragraphs. */
function multiLine(value, max) {
  var s = text(value).replace(/\r\n?/g, '\n').replace(UNSAFE_CHARS, '').replace(/\n{3,}/g, '\n\n');
  return cut(s, max).trim();
}

function text(value) {
  return typeof value === 'string' ? value.normalize('NFC') : '';
}

// Cuts by characters, not by code units, so an emoji is never split in half
function cut(s, max) {
  return Array.from(s).slice(0, max).join('');
}

function digest(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(bytes).slice(0, 32);
}

function parseJson(raw) {
  try {
    var data = JSON.parse(raw);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch (err) {
    return null;
  }
}

// Only a short code goes back, never details of what went wrong
function reply(error) {
  var body = error ? { ok: false, error: error } : { ok: true };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
