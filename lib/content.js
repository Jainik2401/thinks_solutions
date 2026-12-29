// All website text lives here. Edit this file to change the content.
export const company = {
  name: 'Thinks Solutions',
  email: 'hello@thinkssolutions.example', // TODO: replace with your real address
};

// The three stages of the "how AI thinks" story. `shape` is the 3D drawing shown.
export const stages = [
  { shape: 'sense', label: 'Sense', title: 'It listens to your business', text: 'Documents, chats, orders, sensors. We connect the data you already have and clean it up.' },
  { shape: 'brain', label: 'Think', title: 'It understands and reasons', text: 'Language models and machine learning find meaning, spot patterns and weigh the options.' },
  { shape: 'agents', label: 'Act', title: 'It gets the work done', text: 'AI agents draft replies, update systems and raise alerts, with a person approving what matters.' },
];

export const services = [
  { title: 'AI Agents', text: 'Assistants that carry out multi-step tasks across your tools.', tag: 'Automate' },
  { title: 'Chatbots & Copilots', text: 'Support and internal help that answers from your own knowledge.', tag: 'Assist' },
  { title: 'Document Intelligence', text: 'Read invoices, forms and contracts and turn them into clean data.', tag: 'Extract' },
  { title: 'Predictive Analytics', text: 'Forecast demand, churn and risk before they happen.', tag: 'Predict' },
  { title: 'Computer Vision', text: 'Inspect, count and recognise what a camera sees.', tag: 'See' },
  { title: 'Web & Mobile Apps', text: 'The products your AI lives in, designed and built end to end.', tag: 'Build' },
];

// Used by the Idea Engine demo. It is a simple template, not a live AI model.
export const industries = ['Retail', 'Healthcare', 'Education', 'Manufacturing', 'Finance'];

export const industryData = {
  Retail: 'orders, stock levels and customer messages',
  Healthcare: 'appointments, forms and patient queries',
  Education: 'course content, attendance and student questions',
  Manufacturing: 'machine readings, inspections and work orders',
  Finance: 'statements, applications and transaction records',
};

export const goals = {
  'Answer questions': { build: 'A copilot that answers from your approved content', act: 'Replies instantly and hands hard cases to your team' },
  'Cut manual work': { build: 'An agent that reads incoming items and fills your systems', act: 'Completes routine entries and asks you to approve exceptions' },
  'Predict what is next': { build: 'A forecasting model trained on your history', act: 'Sends early warnings with suggested next steps' },
};
