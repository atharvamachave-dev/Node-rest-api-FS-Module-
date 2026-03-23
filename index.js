const express = require('express');
const users = require('./MOCK_DATA.json');
const fs = require('fs');

const app = express();
const PORT = 3000;

//Middleware
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  console.log('Time:', Date.now());
  next();
});

app.use((req, res, next) => {
  console.log('Another middleware added for testing git push');
  next();
});

//Routes
app.get('/users', (req, res) => {
  const html = `
    <ul>
        ${users.map((user) => `<li>${user.first_name}</li>`).join('')}
    </ul>
  `;
  res.send(html);
});

app.get('/api/users', (req, res) => {
  res.setHeader('myName', 'Atharva');
  console.log(req.headers);
  return res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((user) => user.id === id);
  if (!user) {
    return res.status(404).json({ error: 'No user found' });
  }
  return res.status(200).json(user);
});

app.post('/api/users/', (req, res) => {
  //Create a new user
  const body = req.body;

  if (
    !body ||
    !body.first_name ||
    !body.last_name ||
    !body.gender ||
    !body.job_title ||
    !body.email
  ) {
    return res.status(400).json({ msg: 'All fields are required..!!' });
  }

  users.push({ ...body, id: users.length + 1 });
  fs.writeFile('./MOCK_DATA.json', JSON.stringify(users), (err, data) => {
    return res.status(201).json({ status: 'success', id: users.length });
  });
});

app.patch('/api/users/:id', (req, res) => {
  //Edit a new user
  const id = Number(req.params.id);
  const body = req.body;
  console.log(id);

  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ status: 'User not found' });
  }

  users[userIndex] = { ...users[userIndex], ...body };

  fs.writeFile('./MOCK_DATA.json', JSON.stringify(users), (err, data) => {
    return res.json({ status: 'success', updatedUser: users[userIndex] });
  });
});

app.delete('/api/users/:id', (req, res) => {
  //Delete an user
  const id = Number(req.params.id);
  const userId = users.findIndex((user) => user.id === id);

  if (userId === -1) {
    return res.status(404).json({ status: 'User not found' });
  }

  const deletedUser = users.splice(userId, 1);

  //Save updated data to file
  fs.writeFile('./MOCK_DATA', JSON.stringify(users), (err, data) => {
    return res.json({ status: 'success', deletedUser: deletedUser[userId] });
  });
});

app.listen(PORT, (req, res) => {
  console.log(`Server started at PORT ${PORT}`);
});
