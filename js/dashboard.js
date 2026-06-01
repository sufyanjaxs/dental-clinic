// Sidebar toggle
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('dashOverlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('active');
}

// Tab switching
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.classList.remove('active');
  });

  const tab = document.getElementById('tab-' + tabName);
  if (tab) tab.style.display = 'block';

  const navItem = document.querySelector(`.sidebar-nav-item[data-tab="${tabName}"]`);
  if (navItem) navItem.classList.add('active');

  const titles = {
    dashboard: 'Dashboard',
    appointments: 'Appointments',
    patients: 'Patients',
    billing: 'Billing & Invoicing',
    treatments: 'Treatment Plans',
    staff: 'Staff Directory',
    reports: 'Reports & Analytics',
    settings: 'Settings'
  };
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = titles[tabName] || 'Dashboard';

  // Close sidebar on mobile after switch
  if (window.innerWidth <= 1024) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('dashOverlay');
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  }

  // Generate chart if dashboard or reports tab
  if (tabName === 'dashboard') generateWeeklyChart();
  if (tabName === 'reports') generateRevenueChart();
}

// Sidebar navigation click handlers
document.querySelectorAll('.sidebar-nav-item').forEach(item => {
  item.addEventListener('click', function(e) {
    e.preventDefault();
    const tab = this.dataset.tab;
    if (tab) switchTab(tab);
  });
});

// Modal functions
let modalMode = 'appointment';
let modalEditRow = null;

function showAddModal(type) {
  modalMode = type;
  modalEditRow = null;
  const overlay = document.getElementById('modalOverlay');
  const title = document.getElementById('modalTitle');

  if (type === 'patient') {
    title.textContent = 'Add New Patient';
    document.getElementById('modalPatientName').placeholder = 'Full name';
    document.getElementById('modalEmail').placeholder = 'email@example.com';
    // Hide time/doctor/service for patient
    document.querySelectorAll('#modalBody .form-row, #modalBody .form-group').forEach((el, i) => {
      if (i > 1) el.style.display = 'none';
    });
    // Add phone field
    let phoneGroup = document.getElementById('modalPhoneGroup');
    if (!phoneGroup) {
      phoneGroup = document.createElement('div');
      phoneGroup.className = 'form-group';
      phoneGroup.id = 'modalPhoneGroup';
      phoneGroup.innerHTML = '<label>Phone</label><input type="tel" id="modalPhone" placeholder="+1 (555) 000-0000">';
      document.getElementById('modalBody').insertBefore(phoneGroup, document.querySelector('#modalBody .btn'));
    }
    phoneGroup.style.display = 'block';
  } else {
    title.textContent = 'New Appointment';
    document.getElementById('modalPatientName').placeholder = 'Full name';
    document.querySelectorAll('#modalBody .form-row, #modalBody .form-group').forEach(el => el.style.display = '');
    const phoneGroup = document.getElementById('modalPhoneGroup');
    if (phoneGroup) phoneGroup.style.display = 'none';
  }

  document.getElementById('modalPatientName').value = '';
  document.getElementById('modalEmail').value = '';
  const phoneField = document.getElementById('modalPhone');
  if (phoneField) phoneField.value = '';

  const today = new Date().toISOString().split('T')[0];
  const dateField = document.getElementById('modalDate');
  if (dateField) {
    dateField.value = today;
    dateField.setAttribute('min', today);
  }

  overlay.classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
}

function saveModal() {
  const name = document.getElementById('modalPatientName').value.trim();
  const email = document.getElementById('modalEmail').value.trim();

  if (!name || !email) {
    alert('Please fill in required fields');
    return;
  }

  if (modalMode === 'patient') {
    const phone = document.getElementById('modalPhone')?.value || 'N/A';
    addPatientRow(name, email, phone);
  } else {
    const date = document.getElementById('modalDate')?.value || 'N/A';
    const time = document.getElementById('modalTime')?.value || 'N/A';
    const service = document.getElementById('modalService')?.value || 'N/A';
    const doctor = document.getElementById('modalDoctor')?.value || 'N/A';
    const formattedDate = date ? new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
    addAppointmentRow(name, email, formattedDate, time, doctor, service);
  }

  closeModal();
}

function addAppointmentRow(name, email, date, time, doctor, service) {
  const tbody = document.getElementById('allAppointmentsBody');
  if (!tbody) return;
  const tr = document.createElement('tr');
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D9488&color=fff&size=40`;
  tr.innerHTML = `
    <td><div class="patient-info"><img src="${avatar}" alt="${name}"><div><h4>${name}</h4><p>${email}</p></div></div></td>
    <td>${date}</td>
    <td>${time}</td>
    <td>${doctor}</td>
    <td>${service}</td>
    <td><span class="status-badge status-confirmed">Confirmed</span></td>
    <td><button class="btn btn-sm" style="padding:6px 12px;background:var(--gray-50);" onclick="editItem('appointment', this)"><i class="fas fa-edit"></i></button></td>
  `;
  tbody.prepend(tr);

  // Update today's appointments table too
  const todayBody = document.getElementById('todayAppointmentsBody');
  if (todayBody) {
    const todayTr = document.createElement('tr');
    todayTr.innerHTML = `
      <td><div class="patient-info"><img src="${avatar}" alt="${name}"><div><h4>${name}</h4><p>${email}</p></div></div></td>
      <td>${time}</td>
      <td>${doctor}</td>
      <td>${service}</td>
      <td><span class="status-badge status-confirmed">Confirmed</span></td>
    `;
    todayBody.prepend(todayTr);
  }

  // Update stats
  const todayAppts = document.getElementById('todayAppts');
  if (todayAppts) {
    todayAppts.textContent = parseInt(todayAppts.textContent) + 1;
  }
}

function addPatientRow(name, email, phone) {
  const tbody = document.getElementById('patientsBody');
  if (!tbody) return;
  const tr = document.createElement('tr');
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D9488&color=fff&size=40`;
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  tr.innerHTML = `
    <td><div class="patient-info"><img src="${avatar}" alt="${name}"><div><h4>${name}</h4><p>New Patient</p></div></div></td>
    <td>${phone}</td>
    <td>${today}</td>
    <td>1</td>
    <td><span class="status-badge status-completed">Active</span></td>
    <td><button class="btn btn-sm" style="padding:6px 12px;background:var(--gray-50);" onclick="editItem('patient', this)"><i class="fas fa-edit"></i></button></td>
  `;
  tbody.prepend(tr);

  // Update total patients
  const totalPatients = document.getElementById('totalPatients');
  if (totalPatients) {
    const current = parseInt(totalPatients.textContent.replace(/,/g, ''));
    totalPatients.textContent = (current + 1).toLocaleString();
  }
}

// Edit item (placeholder)
function editItem(type, btn) {
  alert(`Edit ${type} feature - opens detailed edit form. In production, this would open a pre-filled modal.`);
}

// Global search
function handleSearch(value) {
  const query = value.toLowerCase().trim();
  document.querySelectorAll('.appointment-table tbody tr').forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? '' : 'none';
  });
}

// Generate weekly bar chart
function generateWeeklyChart() {
  const chart = document.getElementById('weeklyChart');
  if (!chart || chart.dataset.generated) return;
  chart.dataset.generated = 'true';

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const data = [8, 12, 10, 15, 9, 4];
  const max = Math.max(...data);
  chart.innerHTML = '';
  chart.style.alignItems = 'flex-end';
  chart.style.justifyContent = 'space-around';

  data.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    const height = (val / max) * 200;
    bar.style.height = height + 'px';
    bar.style.animation = `barGrow 0.6s ease ${i * 0.1}s both`;
    bar.title = `${days[i]}: ${val} appointments`;

    const label = document.createElement('div');
    label.className = 'chart-bar-label';
    label.textContent = days[i];
    bar.appendChild(label);

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.alignItems = 'center';
    wrapper.style.flex = '1';
    wrapper.appendChild(bar);

    // Value on top
    const valLabel = document.createElement('div');
    valLabel.style.cssText = 'font-size:0.75rem;font-weight:600;color:var(--dark);margin-bottom:4px;';
    valLabel.textContent = val;
    wrapper.prepend(valLabel);

    chart.appendChild(wrapper);
  });
}

// Generate revenue chart for reports
function generateRevenueChart() {
  const chart = document.getElementById('revenueChart');
  if (!chart || chart.dataset.generated) return;
  chart.dataset.generated = 'true';

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const data = [32000, 28000, 35000, 41000, 38000, 48920];
  const max = Math.max(...data);
  chart.innerHTML = '';
  chart.style.alignItems = 'flex-end';
  chart.style.justifyContent = 'space-around';

  data.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    bar.style.background = 'linear-gradient(to top, #2563EB, #60A5FA)';
    const height = (val / max) * 200;
    bar.style.height = height + 'px';
    bar.style.animation = `barGrow 0.6s ease ${i * 0.1}s both`;
    bar.title = `${months[i]}: $${val.toLocaleString()}`;

    const label = document.createElement('div');
    label.className = 'chart-bar-label';
    label.textContent = months[i];
    bar.appendChild(label);

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.alignItems = 'center';
    wrapper.style.flex = '1';
    wrapper.appendChild(bar);

    const valLabel = document.createElement('div');
    valLabel.style.cssText = 'font-size:0.65rem;font-weight:600;color:var(--gray-500);margin-bottom:4px;';
    valLabel.textContent = '$' + (val / 1000).toFixed(0) + 'k';
    wrapper.prepend(valLabel);

    chart.appendChild(wrapper);
  });
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
  switchTab('dashboard');
});

// Keyboard shortcut: close modal with Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});
