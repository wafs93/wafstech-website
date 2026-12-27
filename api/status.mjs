// Tells the page which optional features are set up. It returns yes or no only, never a key.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    consult: Boolean(process.env.OPENAI_API_KEY),
    enquiry: Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_TO),
  });
}
