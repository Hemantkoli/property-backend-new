const translations = {
  english: {
    status: {
      Available: 'Available',
      Sold: 'Sold',
      Reserved: 'Reserved',
      Pending: 'Pending',
      Cancelled: 'Cancelled'
    },
    paymentMode: {
      Cash: 'Cash',
      GPay: 'GPay',
      PhonePe: 'PhonePe',
      'Bank Transfer': 'Bank Transfer',
      Cheque: 'Cheque'
    }
  },
  marathi: {
    status: {
      Available: 'उपलब्ध',
      Sold: 'विकले',
      Reserved: 'राखीव',
      Pending: 'प्रलंबित',
      Cancelled: 'रद्द'
    },
    paymentMode: {
      Cash: 'रोख',
      GPay: 'जीपे',
      PhonePe: 'फोनपे',
      'Bank Transfer': 'बँक हस्तांतरण',
      Cheque: 'चेक'
    }
  }
};

const translate = (key, value, language = 'english') => {
  if (translations[language] && translations[language][key] && translations[language][key][value]) {
    return translations[language][key][value];
  }
  return value;
};

module.exports = { translate };