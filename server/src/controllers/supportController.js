import SupportTicket from '../models/SupportTicket.js';

const FAQS = [
  {
    question: 'How do you guarantee farm-to-table freshness?',
    answer: 'We partner directly with certified local organic farms. Our produce is picked at optimal ripeness and transported in temperature-controlled vehicles, reaching our delivery hubs within hours of harvest.'
  },
  {
    question: 'What are your delivery hours and charges?',
    answer: 'We deliver daily from 7:00 AM to 10:00 PM. Delivery is free for FreshHarvest Premium members or for orders above $50. Standard delivery is $4.99.'
  },
  {
    question: 'Can I change or cancel my order after placing it?',
    answer: 'Orders can be cancelled or modified up to 2 hours before the scheduled delivery window. You can manage this from your Order History page or by contacting support.'
  },
  {
    question: 'Do you offer contactless delivery?',
    answer: 'Yes! You can choose "Contactless Delivery" during checkout. Our delivery driver will leave the groceries at your doorstep and send you a photo confirmation.'
  },
  {
    question: 'What is your return policy for damaged items?',
    answer: 'We strive for perfect quality, but if you receive any bruised or unsatisfactory item, simply submit a refund request from your order history panel within 24 hours, and we will issue a credit instantly.'
  }
];

export const getFaqs = async (req, res) => {
  res.json({ success: true, data: FAQS });
};

export const createSupportTicket = async (req, res) => {
  const { name, email, subject, message } = req.body;
  try {
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const ticket = await SupportTicket.create({ name, email, subject, message });
    res.status(201).json({ success: true, data: ticket, message: 'Your support ticket has been received.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
