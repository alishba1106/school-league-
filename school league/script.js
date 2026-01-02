// Data storage
let fixtures = [];
let predictions = [];
let usersPoints = {}; // { username: points }
const adminPassword = "myPassword12345678"; // Change this to your secure password
let adminAuthenticated = false;

// Prompt admin login
function promptAdminPassword() {
  const password = prompt("Enter admin password:");
  if (password === adminPassword) {
    alert("Admin access granted");
    adminAuthenticated = true;
    document.getElementById('adminSection').style.display = 'block';
    enableFixtureInputs(true);
    updateFixtureSelect(); // update fixture dropdown for results
    updateFixtureDropdown(); // update fixture dropdown for predictions
  } else {
    alert("Incorrect password");
  }
}

// Enable/disable fixture inputs
function enableFixtureInputs(enable) {
  document.querySelectorAll('.fixture-input input').forEach(inp => inp.disabled = !enable);
  document.querySelector('button[onclick="addFixtures()"]').disabled = !enable;
  document.querySelector('button[onclick="submitResult()"]').disabled = !enable;
}

// Initialize page
window.onload = () => {
  updateFixtureSelect(); // for results
  updateFixtureDropdown(); // for predictions
  updateLeagueTable();
  renderFixtures();
  enableFixtureInputs(false);
  addFixtureInput();
};

// Add fixture input row
function addFixtureInput() {
  const container = document.getElementById('batchInput');
  const div = document.createElement('div');
  div.className = 'fixture-input';
  div.innerHTML = `
    <input type="text" placeholder="Team 1" class="team1" />
    <input type="text" placeholder="Team 2" class="team2" />
    <input type="date" placeholder="Deadline" class="deadline" />
  `;
  container.appendChild(div);
}

// Save fixtures from batch input
function addFixtures() {
  if (!adminAuthenticated) {
    alert("Only admin can add fixtures");
    return;
  }
  const inputs = document.querySelectorAll('.fixture-input');
  inputs.forEach(div => {
    const team1 = div.querySelector('.team1').value.trim();
    const team2 = div.querySelector('.team2').value.trim();
    const deadline = div.querySelector('.deadline').value;
    if (team1 && team2 && deadline) {
      const fixture = {
        id: (Date.now() + Math.random()).toString(),
        team1,
        team2,
        deadline,
        result: null
      };
      fixtures.push(fixture);
    }
  });
  updateFixtureSelect();     // for results dropdown
  updateFixtureDropdown();   // for predictions dropdown
  renderFixtures();
}

// Update dropdown for fixture input (for results)
function updateFixtureSelect() {
  const select = document.getElementById('fixtureSelect');
  select.innerHTML = '';
  fixtures.forEach(fixture => {
    if (!fixture.result) { // only show fixtures without results
      const optionText = `${fixture.team1} vs ${fixture.team2} (Deadline: ${fixture.deadline})`;
      const option = document.createElement('option');
      option.value = fixture.id;
      option.textContent = optionText;
      select.appendChild(option);
    }
  });
}

// Update dropdown for prediction input
function updateFixtureDropdown() {
  const select = document.getElementById('fixturePrediction');
  select.innerHTML = '';
  fixtures.forEach(fixture => {
    if (!fixture.result) { // only show fixtures without results
      const optionText = `${fixture.team1} vs ${fixture.team2} (Deadline: ${fixture.deadline})`;
      const option = document.createElement('option');
      option.value = fixture.id;
      option.textContent = optionText;
      select.appendChild(option);
    }
  });
}

// Render fixtures list
function renderFixtures() {
  const container = document.getElementById('fixturesList');
  container.innerHTML = '';
  fixtures.forEach(f => {
    const div = document.createElement('div');
    div.className = 'fixture-item';
    let text = `${f.team1} vs ${f.team2} | Deadline: ${f.deadline}`;
    if (f.result) {
      text += ` | Result: ${f.result.score1} - ${f.result.score2}`;
    }
    if (adminAuthenticated && !f.result) {
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'delete-button';
      deleteBtn.onclick = () => deleteFixture(f.id);
      div.textContent = text;
      div.appendChild(deleteBtn);
    } else {
      div.textContent = text;
    }
    container.appendChild(div);
  });
}

// Delete fixture
function deleteFixture(fixtureId) {
  if (!adminAuthenticated) {
    alert("Only admin can delete fixtures");
    return;
  }
  fixtures = fixtures.filter(f => f.id !== fixtureId);
  updateFixtureSelect();
  updateFixtureDropdown();
  renderFixtures();
}

// Submit fixture result
function submitResult() {
  if (!adminAuthenticated) {
    alert("Only admin can submit results");
    return;
  }
  const fixtureId = document.getElementById('fixtureSelect').value;
  const score1 = parseInt(document.getElementById('score1').value);
  const score2 = parseInt(document.getElementById('score2').value);
  const fixture = fixtures.find(f => f.id === fixtureId);
  if (!fixture) {
    alert('Fixture not found');
    return;
  }
  if (isNaN(score1) || isNaN(score2)) {
    alert('Enter valid scores');
    return;
  }
  fixture.result = { score1, score2 };
  updatePoints(fixture);
  // Remove fixture from dropdowns after result
  removeFixtureFromDropdown(fixture.id);
  // Remove from admin fixture dropdown (same dropdown here)
  updateFixtureSelect();
  updateFixtureDropdown();
  renderFixtures();
  clearResultInputs();
  updateLeagueTable();
}

// Remove fixture from dropdown after result
function removeFixtureFromDropdown(fixtureId) {
  const select = document.getElementById('fixtureSelect');
  Array.from(select.options).forEach(option => {
    if (option.value === fixtureId) {
      select.removeChild(option);
    }
  });
}

// Clear inputs
function clearResultInputs() {
  document.getElementById('score1').value = '';
  document.getElementById('score2').value = '';
}

// Submit prediction
function submitPrediction() {
  const username = document.getElementById('username').value.trim();
  const lastname = document.getElementById('lastname').value.trim();
  const house = document.getElementById('house').value.trim();
  const form = document.getElementById('form').value.trim();
  const fixtureId = document.getElementById('fixturePrediction').value;
  const predScore1 = parseInt(document.getElementById('predScore1').value);
  const predScore2 = parseInt(document.getElementById('predScore2').value);

  if (!username || !lastname || !house || !form) {
    alert("Please fill in your first name, last name, house, and form");
    return;
  }
  if (!fixtureId) {
    alert('Please select a fixture');
    return;
  }
  if (isNaN(predScore1) || isNaN(predScore2)) {
    alert('Please fill all prediction scores correctly');
    return;
  }
  const fixture = fixtures.find(f => f.id === fixtureId);
  if (!fixture) {
    alert('Fixture not found');
    return;
  }
  if (fixture.result) {
    alert('This fixture already has a result');
    return;
  }
  const now = new Date();
  const deadlineDate = new Date(fixture.deadline);
  if (now > deadlineDate) {
    alert('Prediction deadline has passed');
    return;
  }
  predictions.push({ username, lastname, house, form, fixtureId, predScore1, predScore2 });
  if (!usersPoints[username]) {
    usersPoints[username] = 0;
  }
  updateLeagueTable();
  clearPredictionInputs();
}

// Clear prediction inputs
function clearPredictionInputs() {
  document.getElementById('username').value = '';
  document.getElementById('lastname').value = '';
  document.getElementById('house').value = '';
  document.getElementById('form').value = '';
  document.getElementById('predScore1').value = '';
  document.getElementById('predScore2').value = '';
}

// Update league table
function updateLeagueTable() {
  const tbody = document.querySelector('#leagueTable tbody');
  tbody.innerHTML = '';
  const userArray = Object.keys(usersPoints).map(user => {
    const userPreds = predictions.filter(p => p.username === user);
    const lastPred = userPreds[userPreds.length - 1];
    const { lastname, house, form } = lastPred || {};
    return { user, lastname, house, form, points: usersPoints[user] };
  });
  userArray.sort((a, b) => b.points - a.points);
  userArray.forEach((u, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${u.user}</td>
      <td>${u.lastname || ''}</td>
      <td>${u.house || ''}</td>
      <td>${u.form || ''}</td>
      <td>${u.points}</td>
    `;
    tbody.appendChild(row);
  });
}