const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'rinkalsolanki0822@gmail.com',
        pass: 'srca dvjs ttlr spri' 
    }
});

module.exports = transporter;
