import { protectFormSubmissions } from "@sharadox/form-web-library/form-protection";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";

// Vercel BotID vouches for the contact form's submissions (a server action posts to the page it runs on: the home page
// in each language); the server refuses what it calls a bot. Pages stay open to everyone, crawlers included.
protectFormSubmissions(LOCALES.locales.map((locale) => `/${locale}`));
