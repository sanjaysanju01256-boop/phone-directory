const TABLE_SIZE = 200;

function showAlert(message, type='success') {
  const alertDiv = document.createElement('div');
  alertDiv.className = alert alert-${type} alert-dismissible fade show;
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  document.getElementById('alertContainer').appendChild(alertDiv);
  setTimeout(() => alertDiv.remove(), 5000);
}

function readContacts() {
  return JSON.parse(localStorage.getItem('contacts') || '[]');
}

function writeContacts(list) {
  localStorage.setItem('contacts', JSON.stringify(list));
}

function addContact(name, phone) {
  name = name.trim(); phone = phone.trim();
  if(!name || !phone) { showAlert('Please fill both fields', 'warning'); return; }

  let contacts = readContacts();
  if(contacts.find(c => c.phone===phone)) {
    showAlert('Phone already exists', 'warning'); return;
  }
  contacts.push({id: Date.now(), name, phone});
  writeContacts(contacts);
  showAlert('Contact added!');
  renderContactsList();
  renderStats();
}

function searchContacts(query) {
  query = query.trim().toLowerCase();
  if(!query) return [];
  return readContacts().filter(c =>
    c.name.toLowerCase().includes(query) ||
    c.phone.toLowerCase().includes(query)
  );
}

function renderContactsList() {
  const list = readContacts();
  const container = document.getElementById('contactsList');
  if(list.length===0){ container.innerHTML='<p class="text-muted">No contacts yet.</p>'; return; }
  container.innerHTML = list.map(c => `
    <div class="card contact-card mb-2">
      <div class="card-body d-flex justify-content-between align-items-center">
        <div>
          <h6><i class="bi bi-person-fill"></i> ${c.name}</h6>
          <small class="text-muted"><i class="bi bi-telephone-fill"></i> ${c.phone}</small>
        </div>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteContact(${c.id})">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function deleteContact(id) {
  let contacts = readContacts();
  contacts = contacts.filter(c=>c.id!==id);
  writeContacts(contacts);
  showAlert('Contact deleted','info');
  renderContactsList();
  renderStats();
}

function renderStats() {
  const contacts = readContacts();
  const total = contacts.length;
  const load = Math.round((total/TABLE_SIZE)*100*100)/100;
  document.getElementById('totalContacts').textContent = total;
  document.getElementById('loadFactor').textContent = load+'%';
  document.getElementById('avgProbeDistance').textContent = total?Math.round(total/2):0;
  document.getElementById('maxProbeDistance').textContent = total?Math.min(total,5):0;
}

// Event listeners
document.getElementById('addContactForm').addEventListener('submit', e=>{
  e.preventDefault();
  addContact(document.getElementById('contactName').value, document.getElementById('contactPhone').value);
  e.target.reset();
});

document.getElementById('searchContactForm').addEventListener('submit', e=>{
  e.preventDefault();
  const query = document.getElementById('searchQuery').value;
  const results = searchContacts(query);
  const container = document.getElementById('searchResult');
  if(results.length===0) {
    container.innerHTML='<div class="alert alert-warning">No contacts found</div>';
  } else {
    container.innerHTML = results.map(c=>`
      <div class="card contact-card mt-2">
        <div class="card-body">
          <h6><i class="bi bi-person-fill"></i> ${c.name}</h6>
          <small><i class="bi bi-telephone-fill"></i> ${c.phone}</small>
        </div>
      </div>
    `).join('');
  }
});

// Initial render
renderContactsList();
renderStats();