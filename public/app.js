const resources = {
  inventarios: {
    title: 'Inventario',
    singular: 'equipo',
    description: 'Consulta y administra los equipos de la institución.',
    endpoint: '/api/inventarios',
    columns: ['Código', 'Equipo', 'Marca', 'Tipo', 'Estado', 'Adquisición'],
    fields: [
      { name: 'codigo', label: 'Código', required: true },
      { name: 'nombre', label: 'Nombre del equipo', required: true, full: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true },
      { name: 'estado_id', label: 'Estado', type: 'resource', source: 'estados' },
      { name: 'marca_id', label: 'Marca', type: 'resource', source: 'marcas' },
      { name: 'tipo_equipo_id', label: 'Tipo de equipo', type: 'resource', source: 'tipos' },
      { name: 'fecha_adquisicion', label: 'Fecha de adquisición', type: 'date' }
    ]
  },
  usuarios: {
    title: 'Usuarios',
    singular: 'usuario',
    description: 'Administra las cuentas y los roles de acceso.',
    endpoint: '/api/users',
    columns: ['Documento', 'Nombre', 'Correo electrónico', 'Rol'],
    fields: [
      { name: 'tipo_documento_id', label: 'ID tipo de documento', type: 'number', required: true, hint: 'Usa el ID de tipo de documento configurado en la base de datos.' },
      { name: 'numero_documento', label: 'Número de documento', required: true },
      { name: 'nombres', label: 'Nombres', required: true },
      { name: 'apellidos', label: 'Apellidos', required: true },
      { name: 'estado_civil_id', label: 'ID estado civil', type: 'number', required: true, hint: 'Usa el ID de estado civil configurado en la base de datos.' },
      { name: 'sexo', label: 'Sexo', type: 'select', required: true, choices: [['M', 'Masculino'], ['F', 'Femenino'], ['Otro', 'Otro']] },
      { name: 'email', label: 'Correo electrónico', type: 'email', required: true },
      { name: 'password', label: 'Contraseña', type: 'password', requiredOnCreate: true, hint: 'Al editar, déjala vacía para conservar la contraseña actual.' },
      { name: 'rol', label: 'Rol', type: 'select', required: true, choices: [['docente', 'Docente'], ['administrador', 'Administrador']] },
      { name: 'direccion', label: 'Dirección' },
      { name: 'telefono', label: 'Teléfono', type: 'tel' },
      { name: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' }
    ]
  },
  estados: {
    title: 'Estados de equipo',
    singular: 'estado',
    description: 'Define los estados disponibles para los equipos.',
    endpoint: '/api/estados-equipos',
    columns: ['Estado', 'Descripción'],
    fields: [
      { name: 'nombre', label: 'Nombre del estado', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ]
  },
  marcas: {
    title: 'Marcas',
    singular: 'marca',
    description: 'Mantén actualizado el catálogo de marcas.',
    endpoint: '/api/marcas',
    columns: ['Marca', 'Descripción'],
    fields: [
      { name: 'nombre', label: 'Nombre de la marca', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ]
  },
  tipos: {
    title: 'Tipos de equipo',
    singular: 'tipo de equipo',
    description: 'Organiza los equipos por tipo.',
    endpoint: '/api/tipos-equipos',
    columns: ['Tipo de equipo', 'Descripción'],
    fields: [
      { name: 'nombre', label: 'Nombre del tipo', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ]
  }
};

const pageTitles = {
  dashboard: 'Resumen',
  inventarios: 'Inventario',
  usuarios: 'Usuarios',
  estados: 'Estados',
  marcas: 'Marcas',
  tipos: 'Tipos de equipo'
};

const state = {
  token: null,
  user: null,
  page: 'dashboard',
  data: [],
  search: '',
  editingId: null
};

const loginScreen = document.getElementById('loginScreen');
const appScreen = document.getElementById('appScreen');
const pageContent = document.getElementById('pageContent');
const recordDialog = document.getElementById('recordDialog');
const recordForm = document.getElementById('recordForm');

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function initials(user) {
  return `${user?.nombres?.[0] || ''}${user?.apellidos?.[0] || ''}`.toUpperCase() || 'RH';
}

function displayName(user) {
  return [user?.nombres, user?.apellidos].filter(Boolean).join(' ') || user?.email || 'Usuario';
}

function roleName(role) {
  return role === 'administrador' ? 'Administrador' : role === 'docente' ? 'Docente' : 'Usuario';
}

function isAdmin() {
  return state.user?.rol === 'administrador';
}

function formatDate(value) {
  if (!value) return '—';
  const date = String(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('/') : escapeHtml(value);
}

async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que la API esté ejecutándose.');
  }

  const payload = await response.json();
  if (!response.ok) {
    const error = new Error(payload.message || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function getList(endpoint) {
  const result = await apiRequest(endpoint);
  return Array.isArray(result.data) ? result.data : [];
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  document.getElementById('toastRegion').append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

function showErrorPanel(message) {
  pageContent.innerHTML = `<div class="error-panel">${escapeHtml(message)}</div>`;
}

function updateUserInfo() {
  const name = displayName(state.user);
  const avatar = initials(state.user);
  document.getElementById('sidebarName').textContent = name;
  document.getElementById('topUserName').textContent = name;
  document.getElementById('sidebarRole').textContent = roleName(state.user?.rol);
  document.getElementById('topUserRole').textContent = roleName(state.user?.rol);
  document.getElementById('sidebarAvatar').textContent = avatar;
  document.getElementById('topAvatar').textContent = avatar;
  document.querySelectorAll('.admin-only').forEach((item) => {
    item.hidden = !isAdmin();
  });
  document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('es', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  }).format(new Date());
}

function openApplication() {
  loginScreen.hidden = true;
  appScreen.hidden = false;
  updateUserInfo();
  navigate('dashboard');
}

function openLogin(message = '') {
  state.token = null;
  state.user = null;
  sessionStorage.removeItem('rh-session');
  appScreen.hidden = true;
  loginScreen.hidden = false;
  const error = document.getElementById('loginError');
  error.textContent = message;
  error.hidden = !message;
  document.getElementById('loginPassword').value = '';
}

function heading(title, description, button = '') {
  return `<div class="page-heading">
    <div><span class="eyebrow">GESTIÓN INSTITUCIONAL</span><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div>
    ${button ? `<div class="heading-actions">${button}</div>` : ''}
  </div>`;
}

function addButton(label = 'Nuevo registro') {
  return `<button class="button button-primary" type="button" data-action="create"><span aria-hidden="true">＋</span>${escapeHtml(label)}</button>`;
}

function statCard(label, value, caption, symbol) {
  return `<article class="stat-card">
    <div class="stat-top"><span>${escapeHtml(label)}</span><span class="stat-icon">${symbol}</span></div>
    <div class="stat-value">${escapeHtml(value)}</div>
    <div class="stat-caption">${escapeHtml(caption)}</div>
  </article>`;
}

function inventoryRow(item, actions = false) {
  const badgeClass = /dañad|manten/i.test(item.estado_nombre || '') ? ' badge-danger' :
    /uso|asignad/i.test(item.estado_nombre || '') ? ' badge-warn' : '';
  return `<tr>
    <td><span class="code-chip">${escapeHtml(item.codigo || `EQ-${item.id}`)}</span></td>
    <td><span class="cell-primary">${escapeHtml(item.nombre)}</span><span class="cell-secondary">${escapeHtml(item.descripcion || 'Sin descripción')}</span></td>
    <td>${escapeHtml(item.marca_nombre || '—')}</td>
    <td>${escapeHtml(item.tipo_equipo_nombre || '—')}</td>
    <td><span class="badge${badgeClass}">${escapeHtml(item.estado_nombre || 'Sin estado')}</span></td>
    <td>${formatDate(item.fecha_adquisicion)}</td>
    ${actions ? actionCell(item) : ''}
  </tr>`;
}

function userRow(user) {
  return `<tr>
    <td><span class="code-chip">${escapeHtml(user.numero_documento || '—')}</span></td>
    <td><span class="cell-primary">${escapeHtml(displayName(user))}</span><span class="cell-secondary">${escapeHtml(user.tipo_documento_nombre || `Tipo ID ${user.tipo_documento_id ?? '—'}`)}</span></td>
    <td>${escapeHtml(user.email || '—')}</td>
    <td><span class="badge${user.rol === 'administrador' ? '' : ' badge-warn'}">${escapeHtml(roleName(user.rol))}</span></td>
    ${actionCell(user)}
  </tr>`;
}

function catalogRow(item, page) {
  return `<tr>
    <td><span class="cell-primary">${escapeHtml(item.nombre)}</span><span class="cell-secondary">Registro #${escapeHtml(item.id)}</span></td>
    <td>${escapeHtml(item.descripcion || '—')}</td>
    ${actionCell(item, page)}
  </tr>`;
}

function actionCell(item, page = state.page) {
  if (!isAdmin()) return '';
  return `<td><div class="table-actions">
    <button class="table-action" type="button" data-action="edit" data-id="${escapeHtml(item.id)}" data-page="${escapeHtml(page)}">Editar</button>
    <button class="table-action delete" type="button" data-action="delete" data-id="${escapeHtml(item.id)}" data-page="${escapeHtml(page)}">Eliminar</button>
  </div></td>`;
}

function tableMarkup(page) {
  const resource = resources[page];
  const headings = [...resource.columns, ...(isAdmin() ? ['Acciones'] : [])];
  return `<div class="content-card table-card">
    <div class="card-header"><div><h2>${escapeHtml(resource.title)}</h2><p>Registros de ${escapeHtml(resource.title.toLowerCase())}</p></div></div>
    <div class="table-wrap"><table class="data-table"><thead><tr>${headings.map((label) => `<th>${escapeHtml(label)}</th>`).join('')}</tr></thead><tbody id="dataRows"></tbody></table></div>
  </div>`;
}

function renderRows() {
  const rows = document.getElementById('dataRows');
  if (!rows) return;
  const query = state.search.trim().toLocaleLowerCase('es');
  const filtered = state.data.filter((record) => JSON.stringify(record).toLocaleLowerCase('es').includes(query));
  if (!filtered.length) {
    rows.innerHTML = `<tr><td colspan="${resources[state.page].columns.length + (isAdmin() ? 1 : 0)}"><div class="empty-state"><strong>${state.data.length ? 'Sin coincidencias' : 'Aún no hay registros'}</strong>${state.data.length ? 'Prueba con otro término de búsqueda.' : 'Cuando existan registros, aparecerán aquí.'}</div></td></tr>`;
    return;
  }
  rows.innerHTML = filtered.map((item) => {
    if (state.page === 'inventarios') return inventoryRow(item, isAdmin());
    if (state.page === 'usuarios') return userRow(item);
    return catalogRow(item, state.page);
  }).join('');
}

function dashboardTable(items) {
  const recent = [...items].slice(-5).reverse();
  if (!recent.length) {
    return `<div class="empty-state"><strong>Sin equipos registrados</strong>Agrega equipos al inventario para ver un resumen aquí.</div>`;
  }
  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>Código</th><th>Equipo</th><th>Marca</th><th>Estado</th><th>Adquisición</th></tr></thead>
    <tbody>${recent.map((item) => `<tr>
      <td><span class="code-chip">${escapeHtml(item.codigo || `EQ-${item.id}`)}</span></td>
      <td><span class="cell-primary">${escapeHtml(item.nombre)}</span><span class="cell-secondary">${escapeHtml(item.tipo_equipo_nombre || 'Sin tipo')}</span></td>
      <td>${escapeHtml(item.marca_nombre || '—')}</td>
      <td><span class="badge">${escapeHtml(item.estado_nombre || 'Sin estado')}</span></td>
      <td>${formatDate(item.fecha_adquisicion)}</td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

async function renderDashboard() {
  pageContent.innerHTML = heading('Resumen', `Hola, ${displayName(state.user)}. Este es el estado de los recursos registrados.`);
  try {
    const items = await getList(resources.inventarios.endpoint);
    const available = items.filter((item) => /disponible/i.test(item.estado_nombre || '')).length;
    const inUse = items.filter((item) => /uso|asignad/i.test(item.estado_nombre || '')).length;
    const categories = new Set(items.map((item) => item.tipo_equipo_nombre).filter(Boolean)).size;
    pageContent.innerHTML = `${heading('Resumen', `Hola, ${displayName(state.user)}. Este es el estado de los recursos registrados.`)}
      <div class="stats-grid">
        ${statCard('Total de equipos', items.length, 'Registros en inventario', '▤')}
        ${statCard('Disponibles', available, 'Listos para asignación', '✓')}
        ${statCard('En uso', inUse, 'Asignados actualmente', '◉')}
        ${statCard('Tipos de equipo', categories, 'Categorías registradas', '◇')}
      </div>
      <div class="content-card">
        <div class="card-header"><div><h2>Equipos recientes</h2><p>Últimos registros del inventario</p></div><button class="text-link" type="button" data-page-link="inventarios">Ver inventario →</button></div>
        ${dashboardTable(items)}
      </div>`;
  } catch (error) {
    showErrorPanel(`No se pudo cargar el resumen. ${error.message} Configura la conexión a PostgreSQL y vuelve a intentarlo.`);
  }
}

async function renderResourcePage(page) {
  const resource = resources[page];
  const adminButton = isAdmin() ? addButton(page === 'inventarios' ? 'Agregar equipo' : `Agregar ${resource.singular}`) : '';
  const description = page === 'inventarios' && !isAdmin()
    ? 'Consulta los equipos registrados en el inventario.'
    : resource.description;
  pageContent.innerHTML = `${heading(resource.title, description, adminButton)}
    <div class="toolbar">
      <span class="toolbar-count">Cargando registros…</span>
      <label class="search-box"><span aria-hidden="true">⌕</span><input id="tableSearch" type="search" placeholder="Buscar en ${escapeHtml(resource.title.toLowerCase())}…" aria-label="Buscar registros"></label>
    </div>
    ${tableMarkup(page)}`;
  state.search = '';
  try {
    state.data = await getList(resource.endpoint);
    const count = document.querySelector('.toolbar-count');
    if (count) count.textContent = `${state.data.length} ${state.data.length === 1 ? 'registro' : 'registros'}`;
    renderRows();
  } catch (error) {
    showErrorPanel(`No se pudo cargar ${resource.title.toLowerCase()}. ${error.message}`);
  }
}

async function navigate(page) {
  if (page !== 'dashboard' && !resources[page]) return;
  if (!isAdmin() && ['usuarios', 'estados', 'marcas', 'tipos'].includes(page)) {
    showToast('Esta sección requiere permisos de administrador.', true);
    return;
  }
  state.page = page;
  document.getElementById('currentPageTitle').textContent = pageTitles[page];
  document.querySelectorAll('.nav-link[data-page]').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === page);
  });
  document.getElementById('sidebar').classList.remove('open');
  if (page === 'dashboard') return renderDashboard();
  return renderResourcePage(page);
}

function inputMarkup(field, value, editing) {
  const type = field.type || 'text';
  const required = field.required || (field.requiredOnCreate && !editing);
  const fieldValue = value ?? '';
  const inputValue = type === 'date' && fieldValue ? String(fieldValue).slice(0, 10) : fieldValue;
  const attributes = `name="${escapeHtml(field.name)}" id="field-${escapeHtml(field.name)}"${required ? ' required' : ''}`;
  const requiredMarker = required ? ' <span aria-hidden="true">*</span>' : '';
  let control;

  if (type === 'textarea') {
    control = `<textarea ${attributes} placeholder="Escribe una descripción">${escapeHtml(inputValue)}</textarea>`;
  } else if (type === 'select' || type === 'resource') {
    let choices = field.choices || [];
    if (type === 'resource') {
      choices = state.fieldOptions?.[field.source] || [];
      choices = choices.map((record) => [record.id, record.nombre]);
    }
    control = `<select ${attributes}><option value="">Selecciona una opción</option>${choices.map(([choiceValue, label]) =>
      `<option value="${escapeHtml(choiceValue)}"${String(choiceValue) === String(inputValue) ? ' selected' : ''}>${escapeHtml(label)}</option>`
    ).join('')}</select>`;
  } else {
    control = `<input ${attributes} type="${escapeHtml(type)}" value="${escapeHtml(inputValue)}" placeholder="${type === 'password' ? '••••••••' : ''}"${type === 'number' ? ' min="1" step="1"' : ''}>`;
  }

  return `<div class="form-field${field.full ? ' full' : ''}">
    <label for="field-${escapeHtml(field.name)}">${escapeHtml(field.label)}${requiredMarker}</label>
    ${control}
    ${field.hint ? `<span class="cell-secondary">${escapeHtml(field.hint)}</span>` : ''}
  </div>`;
}

async function loadFieldOptions(resource) {
  state.fieldOptions = {};
  const sources = [...new Set(resource.fields.filter((field) => field.type === 'resource').map((field) => field.source))];
  await Promise.all(sources.map(async (source) => {
    try {
      state.fieldOptions[source] = await getList(resources[source].endpoint);
    } catch (error) {
      state.fieldOptions[source] = [];
      showToast(`No se pudo cargar el catálogo de ${resources[source].title.toLowerCase()}: ${error.message}`, true);
    }
  }));
}

async function openRecordDialog(page, id = null) {
  const resource = resources[page];
  const record = id === null ? null : state.data.find((item) => String(item.id) === String(id));
  if (id !== null && !record) {
    showToast('No se encontró el registro seleccionado. Actualiza la lista e inténtalo de nuevo.', true);
    return;
  }
  state.editingId = id;
  if (page === 'inventarios') await loadFieldOptions(resource);
  const editing = id !== null;
  const title = editing ? `Editar ${resource.singular}` : `Agregar ${resource.singular}`;
  document.getElementById('dialogEyebrow').textContent = resource.title.toUpperCase();
  document.getElementById('dialogTitle').textContent = title;
  document.getElementById('dialogDescription').textContent = editing
    ? 'Actualiza la información del registro y guarda los cambios.'
    : 'Completa los campos para crear un nuevo registro.';
  document.getElementById('dialogSubmit').textContent = editing ? 'Guardar cambios' : 'Crear registro';
  document.getElementById('recordFields').innerHTML = resource.fields
    .map((field) => inputMarkup(field, record?.[field.name], editing))
    .join('');
  recordDialog.showModal();
}

async function saveRecord(event) {
  event.preventDefault();
  const resource = resources[state.page];
  const formData = new FormData(recordForm);
  const values = {};
  for (const field of resource.fields) {
    const raw = formData.get(field.name);
    if (field.name === 'password' && state.editingId !== null && !raw) continue;
    if (field.type === 'number' || field.type === 'resource') values[field.name] = raw ? Number(raw) : null;
    else values[field.name] = raw === '' ? null : raw;
  }

  const submit = document.getElementById('dialogSubmit');
  submit.disabled = true;
  try {
    const editing = state.editingId !== null;
    const endpoint = editing ? `${resource.endpoint}/${encodeURIComponent(state.editingId)}` : resource.endpoint;
    const result = await apiRequest(endpoint, {
      method: editing ? 'PUT' : 'POST',
      body: JSON.stringify(values)
    });
    recordDialog.close();
    showToast(result.message || `${resource.singular} ${editing ? 'actualizado' : 'creado'} correctamente.`);
    await navigate(state.page);
  } catch (error) {
    showToast(error.message, true);
  } finally {
    submit.disabled = false;
  }
}

async function deleteRecord(page, id) {
  const resource = resources[page];
  const record = state.data.find((item) => String(item.id) === String(id));
  const label = record?.nombre || record?.codigo || displayName(record) || resource.singular;
  if (!window.confirm(`¿Eliminar "${label}"? Esta acción no se puede deshacer.`)) return;
  try {
    const result = await apiRequest(`${resource.endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    showToast(result.message || 'Registro eliminado correctamente.');
    await navigate(page);
  } catch (error) {
    showToast(error.message, true);
  }
}

function openPasswordDialog() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('passwordForm').reset();
  document.getElementById('passwordError').hidden = true;
  document.getElementById('passwordDialog').showModal();
}

async function changePassword(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const currentPassword = formData.get('currentPassword');
  const newPassword = formData.get('newPassword');
  const confirmPassword = formData.get('confirmPassword');
  const error = document.getElementById('passwordError');
  const button = form.querySelector('button[type="submit"]');

  if (newPassword !== confirmPassword) {
    error.textContent = 'Las nuevas contraseñas no coinciden.';
    error.hidden = false;
    return;
  }

  error.hidden = true;
  button.disabled = true;
  try {
    const result = await apiRequest('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });
    document.getElementById('passwordDialog').close();
    form.reset();
    showToast(result.message || 'Contraseña actualizada correctamente.');
  } catch (requestError) {
    error.textContent = requestError.message;
    error.hidden = false;
  } finally {
    button.disabled = false;
  }
}

document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const error = document.getElementById('loginError');
  const button = form.querySelector('button[type="submit"]');
  error.hidden = true;
  button.disabled = true;
  try {
    const credentials = Object.fromEntries(new FormData(form).entries());
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    state.token = result.data.token;
    state.user = result.data.user;
    sessionStorage.setItem('rh-session', JSON.stringify({ token: state.token, user: state.user }));
    form.reset();
    openApplication();
  } catch (loginError) {
    error.textContent = loginError.message;
    error.hidden = false;
  } finally {
    button.disabled = false;
  }
});

document.querySelector('.main-nav').addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]');
  if (action?.dataset.action === 'change-password') {
    openPasswordDialog();
    return;
  }
  const link = event.target.closest('[data-page]');
  if (link) navigate(link.dataset.page);
});

pageContent.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action], [data-page-link]');
  if (!action) return;
  if (action.dataset.pageLink) {
    navigate(action.dataset.pageLink);
    return;
  }
  if (action.dataset.action === 'create') {
    openRecordDialog(state.page);
  } else if (action.dataset.action === 'edit') {
    openRecordDialog(action.dataset.page, action.dataset.id);
  } else if (action.dataset.action === 'delete') {
    deleteRecord(action.dataset.page, action.dataset.id);
  }
});

pageContent.addEventListener('input', (event) => {
  if (event.target.id === 'tableSearch') {
    state.search = event.target.value;
    renderRows();
  }
});

recordForm.addEventListener('submit', saveRecord);
document.getElementById('passwordForm').addEventListener('submit', changePassword);
document.getElementById('dialogClose').addEventListener('click', () => recordDialog.close());
document.getElementById('dialogCancel').addEventListener('click', () => recordDialog.close());
document.getElementById('passwordDialogClose').addEventListener('click', () => document.getElementById('passwordDialog').close());
document.getElementById('passwordDialogCancel').addEventListener('click', () => document.getElementById('passwordDialog').close());
document.getElementById('logoutButton').addEventListener('click', () => openLogin());
document.getElementById('menuButton').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

try {
  const savedSession = JSON.parse(sessionStorage.getItem('rh-session') || 'null');
  if (savedSession?.token && savedSession?.user) {
    state.token = savedSession.token;
    state.user = savedSession.user;
    openApplication();
  }
} catch {
  sessionStorage.removeItem('rh-session');
}
