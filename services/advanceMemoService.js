const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Generate Advance Agreement Memo PDF
const generateAdvanceAgreementPDF = async (agreementData) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `Advance-Agreement-${agreementData._id}.pdf`;
      const filePath = path.join(__dirname, '../uploads/documents/temp', fileName);

      // Ensure directory exists
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc.fontSize(14).font('Helvetica-Bold').text('ADVANCE AGREEMENT MEMO', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text('(Developer Side Agreement)', { align: 'center' });
      doc.moveDown(0.5);

      // Divider
      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      // Memo Info
      doc.fontSize(9).font('Helvetica');
      doc.text(`Memo No: ${agreementData.memoNumber}`, 50);
      doc.text(`Date: ${new Date(agreementData.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, 50);
      doc.moveDown(0.5);

      // Developer (Buyer) Section
      doc.fontSize(11).font('Helvetica-Bold').text('DEVELOPER / BUYER DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${agreementData.developerName}`, 50);
      doc.text(`Company: ${agreementData.developerCompany}`, 50);
      doc.text(`GSTIN: ${agreementData.developerGSTIN}`, 50);
      doc.text(`Phone: ${agreementData.developerPhone}`, 50);
      if (agreementData.developerEmail) {
        doc.text(`Email: ${agreementData.developerEmail}`, 50);
      }
      doc.moveDown(0.5);

      // Receiver (Seller) Section
      doc.fontSize(11).font('Helvetica-Bold').text(`${agreementData.receiverType.toUpperCase()} DETAILS:`, 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${agreementData.receiverName}`, 50);
      doc.text(`Type: ${agreementData.receiverType}`, 50);
      doc.text(`Phone: ${agreementData.receiverPhone}`, 50);
      if (agreementData.receiverEmail) {
        doc.text(`Email: ${agreementData.receiverEmail}`, 50);
      }
      if (agreementData.receiverAddress) {
        doc.text(`Address: ${agreementData.receiverAddress}`, 50);
      }
      doc.moveDown(0.5);

      // Property Details
      doc.fontSize(11).font('Helvetica-Bold').text('PROPERTY DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Village: ${agreementData.village}`, 50);
      if (agreementData.surveyNo) {
        doc.text(`Survey No: ${agreementData.surveyNo}`, 50);
      }
      doc.text(`Area: ${agreementData.area}`, 50);
      if (agreementData.location) {
        doc.text(`Location: ${agreementData.location}`, 50);
      }
      if (agreementData.description) {
        doc.text(`Description: ${agreementData.description}`, 50);
      }
      doc.moveDown(0.5);

      // Financial Summary
      doc.fontSize(11).font('Helvetica-Bold').text('FINANCIAL SUMMARY:', 50);

      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 350;

      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', col1, tableTop);
      doc.text('Amount (₹)', col2, tableTop);

      doc.moveTo(50, tableTop + 15).lineTo(555, tableTop + 15).stroke();

      doc.font('Helvetica');
      doc.text('Final Decided Amount:', col1, tableTop + 20);
      doc.text(agreementData.finalDecidedAmount.toLocaleString('en-IN'), col2, tableTop + 20);

      doc.text('Advance Given:', col1, tableTop + 40);
      doc.text(agreementData.advanceGivenAmount.toLocaleString('en-IN'), col2, tableTop + 40);

      doc.font('Helvetica-Bold');
      doc.text('Remaining Amount:', col1, tableTop + 60);
      doc.text(agreementData.remainingAmount.toLocaleString('en-IN'), col2, tableTop + 60);

      doc.moveTo(50, tableTop + 75).lineTo(555, tableTop + 75).stroke();

      doc.moveDown(2);

      // Payment Details
      doc.fontSize(10).font('Helvetica-Bold').text('PAYMENT DETAILS:', 50);
      doc.font('Helvetica');
      doc.text(`Payment Mode: ${agreementData.paymentMode}`, 50);
      if (agreementData.chequeNo) {
        doc.text(`Cheque No: ${agreementData.chequeNo}`, 50);
      }
      doc.moveDown(0.5);

      // Agreement Terms
      doc.fontSize(11).font('Helvetica-Bold').text('AGREEMENT TERMS & CONDITIONS:', 50);
      doc.fontSize(9).font('Helvetica');

      doc.fontSize(10).font('Helvetica-Bold').text('Advance Nature:', 50, doc.y);
      doc.fontSize(9).font('Helvetica');
      doc.text(`Type: ${agreementData.advanceType}`, 50, doc.y);
      doc.text(`Condition: ${agreementData.advanceCondition}`, 50, doc.y, { width: 480 });
      doc.moveDown(0.3);

      doc.fontSize(10).font('Helvetica-Bold').text('Validity Period:', 50, doc.y);
      doc.fontSize(9).font('Helvetica');
      const validityEnd = new Date(agreementData.validityEndDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
      doc.text(`${agreementData.validityPeriod} days (Valid Till: ${validityEnd})`, 50, doc.y);
      doc.moveDown(0.3);

      doc.fontSize(10).font('Helvetica-Bold').text('Rights & Permissions:', 50, doc.y);
      doc.fontSize(9).font('Helvetica');
      doc.text(`✓ Property Inspection: ${agreementData.propertyInspectionRights ? 'Yes' : 'No'}`, 50, doc.y);
      doc.text(`✓ Document Verification: ${agreementData.documentVerificationRights ? 'Yes' : 'No'}`, 50, doc.y);
      doc.text(`✓ Negotiation Allowed: ${agreementData.negotiationAllowed ? 'Yes' : 'No'}`, 50, doc.y);
      
      if (agreementData.additionalTerms) {
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica-Bold').text('Additional Terms:', 50, doc.y);
        doc.fontSize(9).font('Helvetica');
        doc.text(agreementData.additionalTerms, 50, doc.y, { width: 480 });
      }

      doc.moveDown(1);

      // Legal Notice
      doc.fontSize(8).font('Helvetica-Bold').text('LEGAL NOTICE:', 50);
      doc.fontSize(8).font('Helvetica');
      doc.text('This is a binding agreement between the parties mentioned above. Both parties agree to the terms and conditions specified herein.', 50, doc.y, { width: 480 });
      doc.moveDown(0.5);

      // Signature Section
      doc.fontSize(10).font('Helvetica-Bold').text('AUTHORIZED SIGNATURES:', 50);
      doc.moveDown(0.5);

      const signatureY = doc.y;
      doc.fontSize(9).font('Helvetica');
      doc.text('_______________________', 50, signatureY);
      doc.text(`Developer\n${agreementData.developerName}`, 50, signatureY + 25);

      doc.text('_______________________', 320, signatureY);
      doc.text(`${agreementData.receiverType}\n${agreementData.receiverName}`, 320, signatureY + 25);

      doc.end();

      stream.on('finish', () => {
        console.log(`✅ Advance Agreement PDF Generated: ${fileName}`);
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

// Generate Advance Booking Memo PDF (Customer side - already created)
const generateAdvanceBookingMemo = async (paymentData, customerData, plotData) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `Advance-Booking-${paymentData._id}.pdf`;
      const filePath = path.join(__dirname, '../uploads/documents/temp', fileName);

      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc.fontSize(14).font('Helvetica-Bold').text('SOMANING KOLI', { align: 'center' });
      doc.fontSize(11).font('Helvetica').text('Samarth Developers Pro Pvt. Ltd.', { align: 'center' });
      doc.fontSize(9).text('GSTIN: 27DNJPK9124G1ZR', { align: 'center' });
      doc.moveDown(0.5);

      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(13).font('Helvetica-Bold').text('ADVANCE BOOKING CONFIRMATION MEMO', { align: 'center' });
      doc.moveDown(0.5);

      doc.fontSize(10).font('Helvetica');
      doc.text(`Memo No: ${paymentData._id}`, 50);
      doc.text(`Date: ${new Date(paymentData.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, 50);
      doc.moveDown(0.5);

      // Customer Details
      doc.fontSize(11).font('Helvetica-Bold').text('CUSTOMER DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${customerData.name || 'N/A'}`, 50);
      doc.text(`Mobile: ${customerData.mobile || 'N/A'}`, 50);
      doc.text(`Email: ${customerData.email || 'N/A'}`, 50);
      doc.moveDown(0.5);

      // Plot Details
      doc.fontSize(11).font('Helvetica-Bold').text('PLOT / PROPERTY DETAILS:', 50);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Plot Number: ${plotData.plotNumber}`, 50);
      doc.text(`Village: ${plotData.village}`, 50);
      doc.text(`Area: ${plotData.area} sq.ft.`, 50);
      doc.text(`Location: ${plotData.location}`, 50);
      doc.moveDown(0.5);

      // Payment Details
      doc.fontSize(11).font('Helvetica-Bold').text('PAYMENT DETAILS:', 50);

      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 300;

      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', col1, tableTop);
      doc.text('Amount (₹)', col2, tableTop);

      doc.moveTo(50, tableTop + 15).lineTo(555, tableTop + 15).stroke();

      doc.font('Helvetica');
      doc.text('Total Amount:', col1, tableTop + 20);
      doc.text(paymentData.totalAmount?.toLocaleString('en-IN') || '0', col2, tableTop + 20);

      doc.text('Advance Received:', col1, tableTop + 40);
      doc.text(paymentData.amount?.toLocaleString('en-IN') || '0', col2, tableTop + 40);

      const balance = (paymentData.totalAmount - paymentData.amount) || 0;
      doc.font('Helvetica-Bold');
      doc.text('Balance Due:', col1, tableTop + 60);
      doc.text(balance.toLocaleString('en-IN'), col2, tableTop + 60);

      doc.moveTo(50, tableTop + 75).lineTo(555, tableTop + 75).stroke();

      doc.moveDown(2);

      // Footer
      doc.fontSize(8).font('Helvetica').text('This is an electronically generated document. Digital signatures are used for authenticity.', 50, doc.y, { align: 'center', width: 500 });

      doc.end();

      stream.on('finish', () => {
        console.log(`✅ Advance Booking Memo PDF Generated: ${fileName}`);
        resolve(filePath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateAdvanceAgreementPDF,
  generateAdvanceBookingMemo
};
