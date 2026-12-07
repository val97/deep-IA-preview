/* DEEP IA · one setting for the whole site: where data is sent (26 Nov 2026).
   DEEP_ENDPOINT = the Google Apps Script web app address (ends with /exec; setup: site/logger/README.md).
   Used only by the « Relecture » mode (relecture.js), when a reviewer clicks « Envoyer mes suggestions ». Empty: the
   suggestions are downloaded as a CSV file instead. The activity logs and progress go to the Django back end (deep-api.js,
   deep-sync.js), never here (checked 4 Dec 2026). */
window.DEEP_ENDPOINT = "https://script.google.com/macros/s/AKfycbxYkuj2Gecv0XpaaFYVVVj5zVxU82WXq3-f9FeWwGornHHoIqWJGShg3OZuLaOtr9Io/exec";   // the team's Google Sheet (26 Nov 2026)
