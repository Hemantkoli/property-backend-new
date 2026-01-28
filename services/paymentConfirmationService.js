const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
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

// Generate Advance Payment Memo PDF
const generateAdvancePaymentMemo = async (paymentData, customerData, plotData) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `Advance-Memo-${paymentData._id}.pdf`;
      const filePath = path.join(__dirname, '../uploads/documents/temp', fileName);

      // Ensure directory exists
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header with Company Info
      doc.fontSize(14).font('Helvetica-Bold').text('SOMANING KOLI', { align: 'center' });
      doc.fontSize(11).font('Helvetica').text('Samarth Developers Pro Pvt. Ltd.', { align: 'center' });
      doc.fontSize(9).text('GSTIN: 27DNJPK9124G1ZR', { align: 'center' });
      doc.moveDown(0.5);

      // Divider line
      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      // Title
      doc.fontSize(13).font('Helvetica-Bold').text('ADVANCE BOOKING CONFIRMATION MEMO', { align: 'center' });
      doc.moveDown(0.5);

      // Memo Number and Date
      doc.fontSize(10).font('Helvetica');
      doc.text(`Memo No: ${paymentData._id}`, 50);
      doc.text(`Date: ${new Date(paymentData.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, 50);
      doc.moveDown(0.5);

      // Customer Details Section
      doc.fontSize(11).font('Helvetica-Bold').text('CUSTOMER DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${customerData.name || 'N/A'}`, 50);
      doc.text(`Mobile: ${customerData.mobile || 'N/A'}`, 50);
      doc.text(`Email: ${customerData.email || 'N/A'}`, 50);
      doc.text(`Address: ${customerData.address || 'N/A'}`, 50);
      doc.moveDown(0.5);

      // Plot Details Section
      doc.fontSize(11).font('Helvetica-Bold').text('PLOT / PROPERTY DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Plot Number: ${plotData.plotNumber || 'N/A'}`, 50);
      doc.text(`Village/Area: ${plotData.village || 'N/A'}`, 50);
      doc.text(`Location: ${plotData.location || 'N/A'}`, 50);
      doc.text(`Area: ${plotData.area || 'N/A'} sq.ft.`, 50);
      doc.text(`Survey No: ${plotData.surveyNo || 'N/A'}`, 50);
      doc.moveDown(0.5);

      // Payment Details Section
      doc.fontSize(11).font('Helvetica-Bold').text('PAYMENT DETAILS:', 50);
      
      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 300;

      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', col1, tableTop);
      doc.text('Amount (₹)', col2, tableTop);

      doc.moveTo(50, tableTop + 15).lineTo(555, tableTop + 15).stroke();

      doc.font('Helvetica');
      doc.text('Total Plot Price:', col1, tableTop + 20);
      doc.text(paymentData.totalAmount?.toLocaleString('en-IN') || '0', col2, tableTop + 20);

      doc.text('Advance Payment Received:', col1, tableTop + 40);
      doc.text(paymentData.amount?.toLocaleString('en-IN') || '0', col2, tableTop + 40);

      const balance = (paymentData.totalAmount - paymentData.amount) || 0;
      doc.font('Helvetica-Bold');
      doc.text('Balance Amount Due:', col1, tableTop + 60);
      doc.text(balance.toLocaleString('en-IN'), col2, tableTop + 60);

      doc.moveTo(50, tableTop + 75).lineTo(555, tableTop + 75).stroke();
      
      doc.moveDown(2);

      // Payment Method
      doc.fontSize(10).font('Helvetica-Bold').text('PAYMENT METHOD:', 50);
      doc.font('Helvetica').text(`${paymentData.paymentMode || 'Cash'}`, 50);
      if (paymentData.chequeNo) {
        doc.text(`Cheque No: ${paymentData.chequeNo}`, 50);
      }
      doc.moveDown(0.5);

      // GST Information (if applicable)
      if (paymentData.gstAmount) {
        doc.fontSize(10).font('Helvetica-Bold').text('GST DETAILS:', 50);
        doc.font('Helvetica');
        doc.text(`GST Rate: ${paymentData.gstRate || '5'}%`, 50);
        doc.text(`GST Amount: ₹${paymentData.gstAmount.toLocaleString('en-IN')}`, 50);
        doc.moveDown(0.5);
      }

      // Terms & Conditions
      doc.fontSize(10).font('Helvetica-Bold').text('TERMS & CONDITIONS:', 50);
      doc.fontSize(8).font('Helvetica');
      doc.text('1. This advance payment is non-refundable as per policy.', 50, doc.y, { width: 500 });
      doc.text('2. The balance amount is due as per the agreement terms.', 50, doc.y, { width: 500 });
      doc.text('3. A formal agreement will be executed once full payment is received.', 50, doc.y, { width: 500 });
      doc.moveDown(1);

      // Signature Section
      doc.fontSize(10).font('Helvetica-Bold').text('AUTHORIZATIONS:', 50);
      doc.moveDown(0.5);

      const signatureY = doc.y;
      doc.fontSize(9).font('Helvetica');
      doc.text('________________________', 50, signatureY);
      doc.text('Buyer / Customer', 50, signatureY + 20);

      doc.text('________________________', 300, signatureY);
      doc.text('Seller / Company', 300, signatureY + 20);

      doc.moveDown(3);

      // Footer
      doc.fontSize(8).font('Helvetica').text('This is an electronically generated document. Digital signatures are used for authenticity.', 50, doc.y, { align: 'center', width: 500 });

      doc.end();

      stream.on('finish', () => {
        console.log(`✅ PDF Generated: ${fileName}`);
        resolve(filePath);
      });

      stream.on('error', (err) => {
        console.error('❌ PDF Stream Error:', err);
        reject(err);
      });
    } catch (error) {
      console.error('❌ PDF Generation Error:', error);
      reject(error);
    }
  });
};

// Format Marathi Message
const formatMarathiMessage = (paymentData, customerData, plotData) => {
  const date = new Date(paymentData.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const balance = (paymentData.totalAmount - paymentData.amount) || 0;

  return `प्रिय ${customerData.name},

🎉 आपली इसारत राशि ₹${paymentData.amount.toLocaleString('en-IN')} आज दिनांक ${date} को प्राप्त हुई है।

📍 संबंधित प्लॉट / जमीन:
Village: ${plotData.village}
Survey No: ${plotData.surveyNo || 'N/A'}
Area: ${plotData.area} sq.ft.
Location: ${plotData.location}

💰 भुगतान विवरण:
कुल ठरलेली रक्कम: ₹${paymentData.totalAmount.toLocaleString('en-IN')}
प्राप्त इसारत: ₹${paymentData.amount.toLocaleString('en-IN')}
बाकी देय रक्कम: ₹${balance.toLocaleString('en-IN')}

📄 आपकी पुष्टि के लिए PDF Memo संलग्न किया गया है।

धन्यवाद!
SOMANING KOLI
Samarth Developers Pro Pvt. Ltd.
GSTIN: 27DNJPK9124G1ZR`;
};

// Format English Message
const formatEnglishMessage = (paymentData, customerData, plotData, dealAmount = 0, balance = 0) => {
  const date = new Date(paymentData.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return `Dear ${customerData.name},

Your advance payment of ₹${paymentData.amount.toLocaleString('en-IN')} has been received on ${date}.

Plot Details:
${plotData.village}, Survey No. ${plotData.plotNumber}
Area: ${plotData.area} sq.ft

Total Price: ₹${dealAmount.toLocaleString('en-IN')}
Remaining Balance: ₹${balance.toLocaleString('en-IN')}

Official PDF memo is attached for your records.

Thank you!
SOMANING KOLI
Samarth Developers Pro Pvt. Ltd.
GSTIN: 27DNJPK9124G1ZR`;
};

// Send SMS Message (fallback for WhatsApp)
const sendSMSMessage = async (phoneNumber, message) => {
  try {
    // Use Fast2SMS as configured in auth.js
    const fast2smsUrl = 'https://www.fast2sms.com/dev/bulkV2';
    const apiKey = process.env.SMS_API_KEY || 'yx64mVSKKK7LIqwRnHfXCUz1cGUczusWVRmtYlpivg0ADqPf3feoPw9ROuzp';
    
    const params = new URLSearchParams({
      authorization: apiKey,
      route: 'v3',
      sender_id: 'FSTSMS',
      message: message,
      language: 'english',
      flash: 0,
      numbers: phoneNumber
    });

    console.log(`📤 Sending SMS to ${phoneNumber} via Fast2SMS...`);
    
    const response = await axios.get(`${fast2smsUrl}?${params.toString()}`);
    
    if (response.data.return) {
      console.log(`✅ SMS sent successfully to ${phoneNumber} via Fast2SMS`);
      return true;
    } else {
      console.log(`❌ SMS failed to ${phoneNumber} via Fast2SMS:`, response.data);
      return false;
    }
  } catch (error) {
    console.error(`❌ SMS error for ${phoneNumber}:`, error.message);
    return false;
  }
};

// Send Email with PDF Attachment
const sendEmailPaymentConfirmation = async (email, subject, message, pdfPath) => {
  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: subject,
      text: message,
      html: `<pre style="font-family: Arial, sans-serif; white-space: pre-wrap;">${message}</pre>`,
      attachments: pdfPath ? [
        {
          filename: `Advance-Payment-Memo.pdf`,
          path: pdfPath
        }
      ] : []
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email confirmation sent to ${email}`);
    return true;
  } catch (error) {
    console.error(`❌ Email error for ${email}:`, error.message);
    return false;
  }
};

// Main function to send payment confirmation
const sendPaymentConfirmation = async (paymentData, customerData, plotData, dealAmount = 0, balance = 0) => {
  try {
    console.log(`📧 Sending payment confirmation for Payment ID: ${paymentData._id}`);

    // Generate PDF Memo
    let pdfPath = null;
    try {
      pdfPath = await generateAdvancePaymentMemo(paymentData, customerData, plotData);
    } catch (error) {
      console.error('❌ PDF generation failed:', error.message);
    }

    // Prepare message in Hinglish format
    const message = formatEnglishMessage(paymentData, customerData, plotData, dealAmount, balance);

    const subject = `Advance Booking Confirmation – Samarth Developers Pro Pvt. Ltd.`;

    let sentCount = 0;

    // Send WhatsApp/SMS if phone available
    if (customerData.whatsapp || customerData.mobile) {
      const phone = customerData.whatsapp || customerData.mobile;
      
      // Try WhatsApp first
      let messageSent = false;
      if (twilioClient) {
        try {
          const phoneFormatted = phone.startsWith('+') ? phone : `+91${phone}`;
          await twilioClient.messages.create({
            body: message,
            from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
            to: `whatsapp:${phoneFormatted}`
          });
          console.log(`✅ WhatsApp confirmation sent to ${phone}`);
          messageSent = true;
        } catch (error) {
          console.error(`❌ WhatsApp error for ${phone}:`, error.message);
        }
      }
      
      // Fallback to SMS if WhatsApp failed or not configured
      if (!messageSent) {
        messageSent = await sendSMSMessage(phone, message);
      }
      
      if (messageSent) sentCount++;
    }

    // Send Email if email available
    if (customerData.email) {
      const emailSent = await sendEmailPaymentConfirmation(customerData.email, subject, message, pdfPath);
      if (emailSent) sentCount++;
    }

    console.log(`✅ Payment confirmation sent via ${sentCount} channel(s)`);
    return {
      success: true,
      emailSent: customerData.email ? sentCount > 0 : false,
      whatsappSent: (customerData.whatsapp || customerData.mobile) ? sentCount > (customerData.email ? 1 : 0) : false,
      memoUrl: pdfPath ? `/uploads/documents/temp/Advance-Memo-${paymentData._id}.pdf` : null
    };
  } catch (error) {
    console.error('❌ Error in sendPaymentConfirmation:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  sendPaymentConfirmation,
  generateAdvancePaymentMemo,
  formatMarathiMessage,
  formatEnglishMessage,
  sendEmailPaymentConfirmation
};
