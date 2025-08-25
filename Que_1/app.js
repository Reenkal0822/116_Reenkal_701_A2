const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');

const app = express();


app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      cb(null, './uploads/');
    } else {
      cb(new Error('Only jpeg and png images are allowed!'));
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});

const upload = multer({ storage });

app.get('/', (req, res) => {
  res.render('form', { data: {}, errors: {} });
});

app.post(
  '/register',
  upload.fields([
    { name: 'profilePic', maxCount: 1 },
    { name: 'otherPics[]', maxCount: 5 }
  ]),
  [
    body('uname').notEmpty().withMessage('Username is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('cpass').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
    body('email').isEmail().withMessage('Invalid email'),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('hobby').custom((value, { req }) => {
      if (!req.body.hobby) {
        throw new Error('Select at least one hobby');
      }
      return true;
    }),
  ],
  (req, res) => {
    const errors = validationResult(req);
    const data = req.body;

    if (data.hobby && typeof data.hobby === 'string') {
      data.hobby = [data.hobby];
    }

    if (req.fileValidationError) {
      errors.errors.push({ param: 'profilePic', msg: req.fileValidationError });
    }

    if (!errors.isEmpty()) {
      if (req.files) {
        Object.values(req.files).flat().forEach(file => {
          fs.unlink(file.path, () => {});
        });
      }

      return res.render('form', {
        data,
        errors: errors.mapped()
      });
    }

    const profilePic = req.files['profilePic']?.[0]?.filename || null;
    const otherPics = req.files['otherPics[]']?.map(f => f.filename) || [];

    res.render('view_result', {
      data,
      profilePic,
      otherPics
    });
  }
);

app.get('/download/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.filename);
  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).send('File not found');
  }
});

app.listen(8000, () => {
  console.log('Server running on port 8000');
});
