const Investor = require('../models/Investor');
const AutomaticMessage = require('../models/AutomaticMessage');
const nodemailer = require('nodemailer');

let twilioClient = null;
try {
  const twilio = require('twilio');
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (err) {
  console.log('ℹ️ Twilio not configured');
}

const festivalDates = {
  'Diwali': { month: 10, date: 1 }, // Approximate
  'Gudhi Padwa': { month: 3, date: 21 },
  'Makar Sankranti': { month: 1, date: 14 },
  'Holi': { month: 3, date: 25 },
  'Ganesh Chaturthi': { month: 8, date: 15 },
  'Navratri': { month: 9, date: 21 },
  'Dussehra': { month: 10, date: 2 },
  'New Year': { month: 1, date: 1 },
  'Shravan': { month: 7, date: 21 },
  'Christmas': { month: 12, date: 25 }
};

// Check if today is a festival day
const isFestivalToday = (festival) => {
  const today = new Date();
  const festivalDate = festivalDates[festival];
  
  if (!festivalDate) return false;
  
  return today.getMonth() + 1 === festivalDate.month && 
         today.getDate() === festivalDate.date;
};

// Format message with company branding
const formatMessageWithBranding = (template, companyName, companyTagline, style) => {
  let header = '';
  let footer = '';
  
  if (style === 'Emotional') {
    header = '💖 ';
    footer = `\n\nWith Love & Respect,\n${companyName}\n${companyTagline}`;
  } else if (style === 'Professional') {
    header = '🎉 ';
    footer = `\n\nBest Regards,\n${companyName}\n${companyTagline}`;
  } else if (style === 'Creative') {
    header = '✨ ';
    footer = `\n\n━━━━━━━━━━━━━━━━━━\n${companyName}\n${companyTagline}\n━━━━━━━━━━━━━━━━━━`;
  }
  
  return `${header}${template}${footer}`;
};

// Send WhatsApp message via Twilio
const sendWhatsAppMessage = async (phoneNumber, message, companyName) => {
  if (!twilioClient) {
    console.log('⚠️ Twilio not configured');
    return false;
  }
  
  try {
    const phone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
    
    await twilioClient.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${phone}`
    });
    
    console.log(`✅ WhatsApp sent to ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error(`❌ WhatsApp error for ${phoneNumber}:`, error.message);
    return false;
  }
};

// Send SMS message via Twilio
const sendSMSMessage = async (phoneNumber, message) => {
  if (!twilioClient) {
    console.log('⚠️ Twilio not configured');
    return false;
  }
  
  try {
    const phone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
    
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    });
    
    console.log(`✅ SMS sent to ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error(`❌ SMS error for ${phoneNumber}:`, error.message);
    return false;
  }
};

// Send Email message
const sendEmailMessage = async (email, subject, message) => {
  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
    
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: subject,
      text: message,
      html: `<pre>${message}</pre>`
    });
    
    console.log(`✅ Email sent to ${email}`);
    return true;
  } catch (error) {
    console.error(`❌ Email error for ${email}:`, error.message);
    return false;
  }
};

// Main function to send festival messages
const sendFestivalMessages = async (festival = null) => {
  try {
    console.log(`🎉 Starting festival message sending process...`);
    
    // Get active messages to send
    let query = { isActive: true };
    if (festival) {
      query.festival = festival;
    }
    
    const messages = await AutomaticMessage.find(query);
    
    if (messages.length === 0) {
      console.log('ℹ️ No active festival messages found');
      return { success: true, sent: 0 };
    }
    
    // Get all active investors
    const investors = await Investor.find({ isActive: true });
    
    if (investors.length === 0) {
      console.log('ℹ️ No active investors found');
      return { success: true, sent: 0 };
    }
    
    let totalSent = 0;
    
    for (const autoMsg of messages) {
      console.log(`\n📤 Processing: ${autoMsg.festival} (${autoMsg.messageStyle})`);
      
      // Format the message with branding
      const formattedMessage = formatMessageWithBranding(
        autoMsg.messageTemplate,
        autoMsg.companyName,
        autoMsg.companyTagline,
        autoMsg.messageStyle
      );
      
      let sentCount = 0;
      
      for (const investor of investors) {
        try {
          // Send via selected channels
          for (const channel of autoMsg.sendVia) {
            if (channel === 'WhatsApp' && investor.whatsapp) {
              await sendWhatsAppMessage(investor.whatsapp, formattedMessage, autoMsg.companyName);
              sentCount++;
            } else if (channel === 'SMS' && investor.mobile) {
              await sendSMSMessage(investor.mobile, formattedMessage);
              sentCount++;
            } else if (channel === 'Email' && investor.email) {
              await sendEmailMessage(investor.email, `Festival Greetings: ${autoMsg.festival}`, formattedMessage);
              sentCount++;
            }
          }
        } catch (error) {
          console.error(`Error sending to ${investor.name}:`, error.message);
        }
      }
      
      // Update message record
      await AutomaticMessage.findByIdAndUpdate(autoMsg._id, {
        lastSentDate: new Date(),
        recipientCount: sentCount
      });
      
      totalSent += sentCount;
      console.log(`✅ ${autoMsg.festival}: Sent to ${sentCount} recipients`);
    }
    
    console.log(`\n🎉 Festival messages completed! Total sent: ${totalSent}`);
    return { success: true, sent: totalSent };
  } catch (error) {
    console.error('❌ Error in sendFestivalMessages:', error.message);
    return { success: false, error: error.message };
  }
};

// Schedule checker - run every hour to check if today is a festival day
const scheduleAutomaticMessages = async () => {
  console.log('⏰ Starting automatic message scheduler...');
  
  setInterval(async () => {
    const now = new Date();
    // Check only at 8 AM
    if (now.getHours() === 8 && now.getMinutes() === 0) {
      console.log(`\n🕐 [${now.toLocaleString()}] Checking for festivals...`);
      
      const activeMessages = await AutomaticMessage.find({ isActive: true });
      
      for (const msg of activeMessages) {
        if (isFestivalToday(msg.festival)) {
          console.log(`🎉 Festival detected: ${msg.festival}`);
          await sendFestivalMessages(msg.festival);
        }
      }
    }
  }, 60000); // Check every minute
};

module.exports = {
  sendFestivalMessages,
  scheduleAutomaticMessages,
  isFestivalToday,
  formatMessageWithBranding
};
