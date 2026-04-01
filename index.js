const express = require('express');       // load express module
const nedb = require("nedb-promises");    // load nedb module

const app = express();                    // init app
const db = nedb.create('users.jsonl');    // init db

app.use(express.static('public'));        // enable static routing to "./public" folder
app.use(express.json());                  // automatically decode all requests from JSON
app.use((req, res, next) => {                 //encode all responses into JSON
  res.sendJSON = (data) => res.json(data);
  next();
});

//TODO:
app.get('/users', (req, res) => {
  db.find({})
    .then(users => res.sendJSON(users))
    .catch(error => res.sendJSON({ error }));
});


//TODO:
app.get('/users/:username', (req, res) => {
  const username = req.params.username;
  db.findOne({ username })
    .then(user => {
      if (user) res.sendJSON(user);
      else res.sendJSON({ error: 'Username not found.' });
    })
    .catch(error => res.sendJSON({ error }));
});


//TODO:
app.post('/users', (req, res) => {
  const { username, password, email, name } = req.body;
  if (!username || !password || !email || !name) {
    return res.sendJSON({ error: 'Missing fields.' });
  }
  db.findOne({ username })
    .then(existingUser => {
      if (existingUser) {
        return res.sendJSON({ error: 'Username already exists.' });
      }
      return db.insertOne({ username, password, email, name })
        .then(result => res.sendJSON(result));
    })
    .catch(error => res.sendJSON({ error }));
});



//TODO:
app.patch('/users/:username', (req, res) => {
  const username = req.params.username;
  const updates = req.body;

  db.updateOne({ username }, { $set: updates })
    .then(result => {
      if (result === 0 || result.modifiedCount === 0) {
        res.sendJSON({ error: 'Something went wrong.' });
      } else {
        res.sendJSON({ ok: true });
      }
    })
    .catch(error => res.sendJSON({ error }));
});


//TODO:
app.delete('/users/:username', (req, res) => {
  const username = req.params.username;

  db.deleteOne({ username })
    .then(result => {
      if (result === 0 || result.deletedCount === 0) {
        res.sendJSON({ error: 'Something went wrong.' });
      } else {
        res.sendJSON({ ok: true });
      }
    })
    .catch(error => res.sendJSON({ error }));
});



// default route
app.use((req, res) => {
    res.status(404).send('Invalid URL.');
});

// start server
app.listen(3000,()=>console.log("Server started on http://localhost:3000"));
