export const site = {
  url: 'https://wafstech-website.vercel.app',
  email: 'ultrawafs@gmail.com', tel: '+2348076184819', phone: '+234 807 618 4819', place: 'Ogun State, Nigeria',
  title: 'Wafs Tech | Websites, web apps and AI agents',
  description: 'Wafs Tech is a founder-led technology studio in Nigeria. We build websites, online shops, web apps and AI agents for businesses in Nigeria and the UK.',
};
// key, name, what it is, what it does for the client, project to link to
export const services = [
  ['web', 'Websites', 'Company sites and landing pages, designed from scratch and quick to load on a phone.', 'A new customer trusts you before the first call.', 'vll-healthcare'],
  ['shop', 'Online shops', 'A storefront, a product manager you update yourself, and card payments through Paystack or Stripe.', 'You sell without waiting on a developer.', 'shelovediamonds'],
  ['app', 'Web applications', 'Dashboards, customer portals, calculators and subscription products, with accounts and a database behind them.', 'Spreadsheets and repeated admin go away.', 'sunshoos-accounting'],
  ['ai', 'AI agents', 'Assistants that answer customers, sort incoming work and handle repeat tasks across your tools.', 'Your team gets time back for the work that needs them.', 'wafstax'],
  ['brand', 'Brand design', 'Logos, menus, brochures and rate cards from our design arm, Wafs Design.', 'Your business looks the same everywhere people meet it.', null],
];
export const stack = [
  ['Next.js', 'Builds fast pages that Google can read, so people can find you.', 'LagosLandCheck, Sabi Detective, NaijaTrack'],
  ['React', 'Makes screens that respond at once when someone clicks or types.', 'Sunshoos Accounting'],
  ['Python', 'Does the heavy work behind the screen, such as calculations and documents.', 'Sunshoos Accounting'],
  ['Supabase', 'Stores your data and controls who can sign in and see it.', 'LagosLandCheck, WafsTax, Fit For Purpose'],
  ['OpenAI', 'Lets software read, write and answer questions in plain language.', 'LagosLandCheck, SheLoveDiamonds'],
  ['n8n', 'Connects your tools so that routine jobs run by themselves.', 'WafsTax'],
];
export const steps = [
  ['Brief', 'You tell us what you need and who it is for.'],
  ['Quote', 'You get a written quotation with the scope and the price.'],
  ['Build', 'You follow progress on a live preview link and send changes.'],
  ['Launch', 'We put it on your own domain and hand it over.'],
];
// The brief helper. Fixed rules, no AI: each goal points to one service and one real project.
export const goals = [
  ['Look credible online', 'A website', 'Start with a website: a clear homepage, your services and an easy way to reach you.', 'vll-healthcare'],
  ['Sell products', 'An online shop', 'Start with an online shop: product pages, card payments and a manager you update yourself.', 'shelovediamonds'],
  ['Cut down admin', 'A web app', 'Start with a web app for the one process that takes the most time each week, then add to it.', 'sunshoos-accounting'],
  ['Answer customers faster', 'An AI agent', 'Start with an AI agent trained on your own answers, with a person taking over when needed.', 'wafstax'],
  ['Launch a product idea', 'A web app', 'Start with a small first version that does one job well, then test it with real users.', 'lagoslandcheck'],
];
