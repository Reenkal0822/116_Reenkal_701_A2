// const express=require('express');
// const session=require('express-session');
// const FileStore=require('session-file-store');

// const app=express();

// app.use(express.static('public'));

// app.use(function(req,res,next){
//     console.log(req.method+" "+req.url);
//     next();
// });

// app.use(session({
//     secret:'secret',
//     resave:false,
//     saveUninitialized:false,
//     store: new FileStore({path:'./session_dr'})
// }));

// app.use(express.urlencoded({extended:false}));

const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const path = require('path');

const app = express();

app.use(express.static('public'));

app.use(function(req, res, next) {
    console.log(req.method + " " + req.url);
    next();
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.use(session({
    secret: 'secret',
    resave: false,
    saveUninitialized: false,
    store: new FileStore({ path: './session_dr' })
}));

// Middleware to parse form data
app.use(express.urlencoded({ extended: false }));

// Dummy user for login (username: aaa, password: aaa123)
const USER = {
    username: 'aaa',
    password: 'aaa123'
};

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === USER.username && password === USER.password) {
        req.session.username = username; 
        res.send(`<h2>Login successful</h2><p><a href="/dashboard">Go to Dashboard</a></p>`);
    } else {
        res.send('<h2>Invalid credentials</h2><a href="/login.html">Try again</a>');
    }
});

app.get('/dashboard', (req, res) => {
    if (req.session.username) {
        res.send(`<h2>Welcome, ${req.session.username}</h2><a href="/logout">Logout</a>`);
    } else {
        res.redirect('/login.html');
    }
});

// app.get('/dash',(req,res)=>{
//     if(req.session.username)
//     {
//         res.send(`<h2> welcome xyz<\h2>`);
//     }
//     else
//     {
//         res.redirect('login.html')
//     }
// });
app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.send('Error logging out');
        }
        res.redirect('/login.html');
    });
});

// Start server
app.listen(8000, () => {
    console.log('Server running on port 8000');
});
