/* ==========================================
   VIAJESPRO - FULLY FUNCTIONAL ENGINE
   ========================================== */

const DEFAULT_FLEET = [
    {
        id: 'nissan_nv300',
        name: 'Microbús (Nissan NV300)',
        category: 'microbus',
        typeLabel: 'Microbús Confort',
        capacity: '12 Pasajeros',
        badge: 'Ejecutivo / Turismo',
        icon: 'fa-bus',
        basePrice: 120.00,
        pricePerKm: 1.20,
        status: 'disponible'
    },
    {
        id: 'kia_grand_pregio',
        name: 'Microbús (KIA Grand Pregio)',
        category: 'microbus',
        typeLabel: 'Microbús Excursión',
        capacity: '18 Pasajeros',
        badge: 'Grupos Grandes',
        icon: 'fa-bus-alt',
        basePrice: 150.00,
        pricePerKm: 1.40,
        status: 'disponible'
    },
    {
        id: 'hyundai_h100',
        name: 'Pick-up (Hyundai H100)',
        category: 'pickup',
        typeLabel: 'Pick-up Carga',
        capacity: '1.5 Toneladas',
        badge: 'Carga & Materiales',
        icon: 'fa-truck-pickup',
        basePrice: 95.00,
        pricePerKm: 1.00,
        status: 'disponible'
    },
    {
        id: 'nissan_rogue',
        name: 'Camioneta (Nissan Rogue)',
        category: 'suv',
        typeLabel: 'SUV Personal',
        capacity: '5 Pasajeros',
        badge: 'Confort & Familiar',
        icon: 'fa-car',
        basePrice: 85.00,
        pricePerKm: 0.90,
        status: 'disponible'
    }
];

const DEFAULT_FACTORS = {
    turistico: 15,
    material: 10,
    personal: 0,
    otro: 5,
    ida_vuelta: 1.8,
    solo_ida: 1.0
};

const DEFAULT_REQUESTS = [
    {
        id: 'REQ-1001',
        clientName: 'Roberto Gómez',
        clientPhone: '+52 55 9876 5432',
        vehicleId: 'nissan_nv300',
        vehicleName: 'Microbús (Nissan NV300)',
        tripType: 'turistico',
        tripTypeLabel: 'Viaje Turístico',
        pickupLocation: 'Terminal Central',
        dropoffLocation: 'Playa del Sol',
        tripDirection: 'ida_vuelta',
        distanceKm: 240,
        durationDays: 3,
        startDate: '2026-07-11',
        endDate: '2026-07-14',
        totalPrice: 624.00,
        status: 'aprobado',
        notes: ''
    },
    {
        id: 'REQ-1002',
        clientName: 'Constructora Alfa',
        clientPhone: '+52 55 4433 2211',
        vehicleId: 'hyundai_h100',
        vehicleName: 'Pick-up (Hyundai H100)',
        tripType: 'material',
        tripTypeLabel: 'Viaje de Material / Carga',
        pickupLocation: 'Bodega 4',
        dropoffLocation: 'Obra Campestre',
        tripDirection: 'solo_ida',
        distanceKm: 60,
        durationDays: 1,
        startDate: '2026-07-24',
        endDate: '2026-07-24',
        totalPrice: 170.50,
        status: 'pendiente',
        notes: ''
    }
];

const DEFAULT_ADMINS = [
    {
        name: 'Propietario Principal',
        email: 'admin@viajespro.com',
        password: 'admin123'
    }
];

let appState = {
    role: 'user',
    selectedVehicleId: 'nissan_nv300',
    fleet: [],
    factors: {},
    requests: [],
    admins: [],
    isAdminLoggedIn: false,
    currentAdmin: null
};

document.addEventListener('DOMContentLoaded', () => {
    loadState();
    initDates();
    renderAll();
});

function loadState() {
    const sFleet = localStorage.getItem('viajespro_fleet');
    appState.fleet = sFleet ? JSON.parse(sFleet) : DEFAULT_FLEET;

    const sFactors = localStorage.getItem('viajespro_factors');
    appState.factors = sFactors ? JSON.parse(sFactors) : DEFAULT_FACTORS;

    const sRequests = localStorage.getItem('viajespro_requests');
    appState.requests = sRequests ? JSON.parse(sRequests) : DEFAULT_REQUESTS;

    const sAdmins = localStorage.getItem('viajespro_admins');
    appState.admins = sAdmins ? JSON.parse(sAdmins) : DEFAULT_ADMINS;

    const sSession = localStorage.getItem('viajespro_session');
    if (sSession) {
        appState.currentAdmin = JSON.parse(sSession);
        appState.isAdminLoggedIn = true;
    }
}

function saveState() {
    localStorage.setItem('viajespro_fleet', JSON.stringify(appState.fleet));
    localStorage.setItem('viajespro_factors', JSON.stringify(appState.factors));
    localStorage.setItem('viajespro_requests', JSON.stringify(appState.requests));
    localStorage.setItem('viajespro_admins', JSON.stringify(appState.admins));
    if (appState.currentAdmin) {
        localStorage.setItem('viajespro_session', JSON.stringify(appState.currentAdmin));
    } else {
        localStorage.removeItem('viajespro_session');
    }
}

function initDates() {
    const today = new Date().toISOString().split('T')[0];
    const sDate = document.getElementById('startDate');
    const eDate = document.getElementById('endDate');

    if (sDate) {
        sDate.min = today;
        sDate.value = today;
    }
    if (eDate) {
        eDate.min = today;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        eDate.value = tomorrow.toISOString().split('T')[0];
    }
}

// --- NAVIGATION & ROLE SWITCHING ---
function showSection(sectionId, btn) {
    document.querySelectorAll('#mainNav .nav-btn').forEach(b => b.classList.remove('active-teal'));
    if (btn) btn.classList.add('active-teal');

    document.querySelectorAll('#clientView .app-section').forEach(s => s.style.display = 'none');
    const target = document.getElementById(sectionId);
    if (target) target.style.display = 'block';
}

function toggleRoleSwitch(checkbox) {
    if (checkbox.checked) {
        if (!appState.isAdminLoggedIn) {
            checkbox.checked = false; // Reset toggle until login
            openAdminAuthModal();
            showToast('Debes registrarte o iniciar sesión como Propietario para acceder al panel');
            return;
        }
        switchRole('owner');
    } else {
        switchRole('user');
    }
}

function switchRole(role) {
    appState.role = role;
    const clientView = document.getElementById('clientView');
    const ownerView = document.getElementById('ownerView');
    const lblUserRole = document.getElementById('lblUserRole');
    const lblOwnerRole = document.getElementById('lblOwnerRole');
    const checkbox = document.getElementById('roleToggleCheckbox');

    if (role === 'owner') {
        if (checkbox) checkbox.checked = true;
        clientView.style.display = 'none';
        ownerView.style.display = 'block';
        lblOwnerRole.classList.add('active-mode');
        lblUserRole.classList.remove('active-mode');
        
        const nameEl = document.getElementById('adminSessionName');
        if (nameEl && appState.currentAdmin) {
            nameEl.textContent = appState.currentAdmin.name;
        }

        showToast(`Bienvenido al Panel de Propietario, ${appState.currentAdmin ? appState.currentAdmin.name : ''}`);
    } else {
        if (checkbox) checkbox.checked = false;
        clientView.style.display = 'block';
        ownerView.style.display = 'none';
        lblUserRole.classList.add('active-mode');
        lblOwnerRole.classList.remove('active-mode');
    }
    renderAll();
}

// --- ADMIN AUTH & REGISTRATION ---
function openAdminAuthModal() {
    document.getElementById('adminAuthModal').style.display = 'flex';
}

function closeAdminAuthModal() {
    document.getElementById('adminAuthModal').style.display = 'none';
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById('adminLoginForm');
    const regForm = document.getElementById('adminRegisterForm');
    const tabLogin = document.getElementById('tabLoginBtn');
    const tabReg = document.getElementById('tabRegisterBtn');

    if (tab === 'login') {
        loginForm.style.display = 'block';
        regForm.style.display = 'none';
        tabLogin.classList.add('active-tab');
        tabReg.classList.remove('active-tab');
    } else {
        loginForm.style.display = 'none';
        regForm.style.display = 'block';
        tabReg.classList.add('active-tab');
        tabLogin.classList.remove('active-tab');
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPassword').value.trim();

    const admin = appState.admins.find(a => (a.email === email || a.name === email) && a.password === pass);

    if (admin) {
        appState.isAdminLoggedIn = true;
        appState.currentAdmin = admin;
        saveState();
        closeAdminAuthModal();
        switchRole('owner');
    } else {
        showToast('Credenciales incorrectas. Intenta con admin@viajespro.com / admin123 o regístrate');
    }
}

function handleAdminRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass = document.getElementById('regPassword').value.trim();

    if (appState.admins.some(a => a.email === email)) {
        showToast('Este correo ya se encuentra registrado como propietario');
        return;
    }

    const newAdmin = { name, email, password: pass };
    appState.admins.push(newAdmin);
    appState.currentAdmin = newAdmin;
    appState.isAdminLoggedIn = true;
    
    saveState();
    closeAdminAuthModal();
    showToast('¡Registro de Propietario completado con éxito!');
    switchRole('owner');
}

function adminLogout() {
    appState.isAdminLoggedIn = false;
    appState.currentAdmin = null;
    saveState();
    switchRole('user');
    showToast('Sesión de Propietario cerrada');
}

// --- COTIZADOR ENGINE ---
function renderVehicleSelectionGrid() {
    const grid = document.getElementById('vehicleSelectionGrid');
    if (!grid) return;

    grid.innerHTML = appState.fleet.map(v => {
        const isSelected = v.id === appState.selectedVehicleId;
        const isDisabled = v.status !== 'disponible';

        return `
            <div class="vehicle-select-card ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled-card' : ''}" 
                 onclick="${isDisabled ? `showToast('Vehículo en mantenimiento o no disponible')` : `selectVehicle('${v.id}')`}">
                <h4><i class="fas ${v.icon} text-blue"></i> ${v.name}</h4>
                <p>${v.capacity} • ${v.badge}</p>
                <div class="price-tag">
                    Base: $${v.basePrice.toFixed(2)}/día | $${v.pricePerKm.toFixed(2)}/km 
                    ${isDisabled ? `<span style="color:#8C2929; font-size:0.75rem;">(Mantenimiento)</span>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function selectVehicle(vehicleId) {
    appState.selectedVehicleId = vehicleId;
    renderVehicleSelectionGrid();
    calculateLiveQuote();
}

function onStartDateChange() {
    const sVal = document.getElementById('startDate')?.value;
    const eInput = document.getElementById('endDate');
    if (eInput && sVal) {
        eInput.min = sVal;
        if (eInput.value < sVal) eInput.value = sVal;
    }
    calculateLiveQuote();
}

function calculateLiveQuote() {
    const vehicle = appState.fleet.find(v => v.id === appState.selectedVehicleId) || appState.fleet[0];
    
    const tripType = document.getElementById('tripType')?.value || 'personal';
    const tripDirection = document.getElementById('tripDirection')?.value || 'ida_vuelta';
    const distanceKm = parseFloat(document.getElementById('estimatedDistance')?.value) || 0;
    const durationDays = parseInt(document.getElementById('tripDurationDays')?.value) || 1;

    const otherGroup = document.getElementById('otherTripTypeGroup');
    if (otherGroup) otherGroup.style.display = tripType === 'otro' ? 'block' : 'none';

    const endDateGroup = document.getElementById('endDateGroup');
    if (endDateGroup) endDateGroup.style.display = tripDirection === 'solo_ida' ? 'none' : 'block';

    const directionFactor = appState.factors[tripDirection] || 1.0;
    const totalKm = distanceKm * (tripDirection === 'ida_vuelta' ? 2 : 1);
    
    const baseTotal = vehicle.basePrice * durationDays;
    const kmTotal = totalKm * vehicle.pricePerKm;
    
    const typePercent = appState.factors[tripType] || 0;
    const subtotal = (baseTotal + kmTotal) * directionFactor;
    const typeFee = subtotal * (typePercent / 100);
    
    const finalTotal = subtotal + typeFee;

    document.getElementById('summaryVehicleName').textContent = vehicle.name;
    document.getElementById('summaryVehicleType').textContent = `${vehicle.typeLabel} (${vehicle.capacity})`;
    document.getElementById('summaryBasePrice').textContent = `$${baseTotal.toFixed(2)}`;
    document.getElementById('summaryKmCount').textContent = `${totalKm}`;
    document.getElementById('summaryKmPrice').textContent = `$${kmTotal.toFixed(2)}`;
    document.getElementById('summaryTypeFee').textContent = `$${typeFee.toFixed(2)}`;
    document.getElementById('summaryDirectionFactor').textContent = `${directionFactor}x`;
    document.getElementById('summaryTotalPrice').textContent = `$${finalTotal.toFixed(2)}`;

    return finalTotal;
}

function handleQuoteSubmit(e) {
    e.preventDefault();

    const vehicle = appState.fleet.find(v => v.id === appState.selectedVehicleId);
    if (vehicle.status !== 'disponible') {
        showToast('No se puede cotizar con un vehículo en mantenimiento');
        return;
    }

    const tripType = document.getElementById('tripType').value;
    const otherTripText = document.getElementById('otherTripType').value;
    const tripDirection = document.getElementById('tripDirection').value;
    const pickupLocation = document.getElementById('pickupLocation').value;
    const dropoffLocation = document.getElementById('dropoffLocation').value;
    const distanceKm = parseFloat(document.getElementById('estimatedDistance').value);
    const durationDays = parseInt(document.getElementById('tripDurationDays').value);
    const startDate = document.getElementById('startDate').value;
    const endDate = tripDirection === 'solo_ida' ? startDate : document.getElementById('endDate').value;
    const clientName = document.getElementById('clientName').value;
    const clientPhone = document.getElementById('clientPhone').value;

    const calculatedTotal = calculateLiveQuote();

    const newRequest = {
        id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
        clientName,
        clientPhone,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        tripType: tripType === 'otro' && otherTripText ? otherTripText : tripType,
        tripTypeLabel: tripType === 'otro' ? `Otro (${otherTripText})` : tripType,
        pickupLocation,
        dropoffLocation,
        tripDirection,
        distanceKm,
        durationDays,
        startDate,
        endDate,
        totalPrice: calculatedTotal,
        status: 'pendiente',
        notes: ''
    };

    appState.requests.unshift(newRequest);
    saveState();

    showToast(`¡Solicitud ${newRequest.id} enviada con éxito!`);
    
    // Switch to Mis Solicitudes
    const reqBtn = document.querySelector('[data-target="section-mis-solicitudes"]');
    if (reqBtn) reqBtn.click();

    renderAll();
}

// --- DYNAMIC CALENDAR RENDER ---
function renderDynamicCalendar() {
    const grid = document.getElementById('dynamicCalendarGrid');
    if (!grid) return;

    let html = `
        <div class="cal-day cal-label">Dom</div>
        <div class="cal-day cal-label">Lun</div>
        <div class="cal-day cal-label">Mar</div>
        <div class="cal-day cal-label">Mié</div>
        <div class="cal-day cal-label">Jue</div>
        <div class="cal-day cal-label">Vie</div>
        <div class="cal-day cal-label">Sáb</div>
    `;

    // July 2026 dates (1 to 31)
    const approvedRequests = appState.requests.filter(r => r.status === 'aprobado');

    for (let day = 1; day <= 31; day++) {
        const dateStr = `2026-07-${String(day).padStart(2, '0')}`;
        
        // Check if date is within any approved booking
        const isOccupied = approvedRequests.some(r => dateStr >= r.startDate && dateStr <= r.endDate);
        const isMaintenance = day === 18 || day === 19; // Maintenance sample

        let statusClass = 'status-green';
        if (isMaintenance) statusClass = 'status-red';
        else if (isOccupied) statusClass = 'status-orange';

        html += `<div class="cal-day ${statusClass}">${day}</div>`;
    }

    grid.innerHTML = html;
}

// --- CLIENT REQUESTS LIST ---
function renderUserRequests() {
    const container = document.getElementById('userRequestsList');
    if (!container) return;

    if (appState.requests.length === 0) {
        container.innerHTML = `<p class="muted text-center" style="grid-column:1/-1;">No tienes solicitudes enviadas aún.</p>`;
        return;
    }

    container.innerHTML = appState.requests.map(req => `
        <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong>${req.id}</strong>
                <span class="${req.status === 'aprobado' ? 'req-badge-approved' : req.status === 'rechazado' ? 'req-badge-rejected' : 'req-badge-pending'}">
                    ${req.status.toUpperCase()}
                </span>
            </div>
            <h4><i class="fas fa-bus text-blue"></i> ${req.vehicleName}</h4>
            <p class="muted" style="font-size:0.85rem; margin:8px 0;">
                <strong>Ruta:</strong> ${req.pickupLocation} &rarr; ${req.dropoffLocation}<br>
                <strong>Fechas:</strong> ${req.startDate} al ${req.endDate} (${req.tripDirection === 'ida_vuelta' ? 'Ida y Vuelta' : 'Solo Ida'})
            </p>
            ${req.notes ? `<p style="font-size:0.8rem; background:#FFF3E0; padding:6px; border-radius:6px; margin:5px 0;"><strong>Nota Propietario:</strong> ${req.notes}</p>` : ''}
            <div style="font-size:1.1rem; font-weight:700; color:var(--text-green); margin-top:10px;">
                Total: $${req.totalPrice.toFixed(2)}
            </div>
        </div>
    `).join('');
}

// --- ADMIN CONTROL & OPTIONS PANEL ---
function renderAdminPricing() {
    const container = document.getElementById('adminPricingInputs');
    if (!container) return;

    container.innerHTML = appState.fleet.map(v => `
        <div style="background:#F8FAF9; border-radius:10px; padding:12px; margin-bottom:12px; border:1px solid #D0D7D9;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <h4 style="font-size:0.95rem;">${v.name}</h4>
                <select style="font-size:0.75rem; padding:3px 8px; border-radius:6px;" onchange="changeVehicleStatus('${v.id}', this.value)">
                    <option value="disponible" ${v.status === 'disponible' ? 'selected' : ''}>🟢 Disponible</option>
                    <option value="mantenimiento" ${v.status === 'mantenimiento' ? 'selected' : ''}>🔴 En Mantenimiento</option>
                </select>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div>
                    <label style="font-size:0.75rem;" class="muted">Tarifa Base ($)</label>
                    <div class="input-wrapper" style="padding:6px 10px;">
                        <input type="number" id="adm_base_${v.id}" value="${v.basePrice}" step="1">
                    </div>
                </div>
                <div>
                    <label style="font-size:0.75rem;" class="muted">Costo KM ($)</label>
                    <div class="input-wrapper" style="padding:6px 10px;">
                        <input type="number" id="adm_km_${v.id}" value="${v.pricePerKm}" step="0.1">
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function changeVehicleStatus(vehicleId, status) {
    const vehicle = appState.fleet.find(v => v.id === vehicleId);
    if (vehicle) {
        vehicle.status = status;
        saveState();
        renderVehicleSelectionGrid();
        showToast(`Estado de ${vehicle.name} actualizado a ${status}`);
    }
}

function saveAdminPricing() {
    appState.fleet.forEach(v => {
        const b = parseFloat(document.getElementById(`adm_base_${v.id}`)?.value);
        const k = parseFloat(document.getElementById(`adm_km_${v.id}`)?.value);
        if (!isNaN(b)) v.basePrice = b;
        if (!isNaN(k)) v.pricePerKm = k;
    });

    saveState();
    calculateLiveQuote();
    showToast('Tarifas actualizadas en tiempo real');
}

// RENDER ADMIN TABLE WITH DROPDOWN OPTIONS PANEL
function renderAdminTable() {
    const tbody = document.getElementById('adminRequestsTableBody');
    if (!tbody) return;

    if (appState.requests.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="muted text-center">Sin solicitudes recibidas.</td></tr>`;
        return;
    }

    tbody.innerHTML = appState.requests.map(req => `
        <tr>
            <td><strong>${req.id}</strong></td>
            <td>${req.clientName}<br><small class="muted">${req.clientPhone}</small></td>
            <td>${req.vehicleName}</td>
            <td><strong class="text-green">$${req.totalPrice.toFixed(2)}</strong></td>
            <td>
                <span class="${req.status === 'aprobado' ? 'req-badge-approved' : req.status === 'rechazado' ? 'req-badge-rejected' : 'req-badge-pending'}">
                    ${req.status.toUpperCase()}
                </span>
            </td>
            <td>
                <!-- PANEL DE OPCIONES PLEGABLE DEL PROPIETARIO -->
                <select class="admin-action-select" onchange="handleAdminOptionSelect(this, '${req.id}')">
                    <option value="" disabled selected>⚡ Opciones...</option>
                    <option value="aprobado">🟢 Aprobar Reserva</option>
                    <option value="pendiente">🟡 Marcar Pendiente</option>
                    <option value="rechazado">🔴 Rechazar Reserva</option>
                    <option value="edit">✏️ Ajustar Precio/Notas</option>
                    <option value="delete">🗑️ Eliminar Solicitud</option>
                </select>
            </td>
        </tr>
    `).join('');
}

function handleAdminOptionSelect(selectElem, reqId) {
    const action = selectElem.value;
    selectElem.selectedIndex = 0; // Reset select dropdown title

    const req = appState.requests.find(r => r.id === reqId);
    if (!req) return;

    if (action === 'delete') {
        if (confirm(`¿Estás seguro de eliminar la solicitud ${req.id}?`)) {
            appState.requests = appState.requests.filter(r => r.id !== reqId);
            saveState();
            renderAll();
            showToast(`Solicitud ${reqId} eliminada`);
        }
    } else if (action === 'edit') {
        openEditReqModal(req);
    } else if (['aprobado', 'pendiente', 'rechazado'].includes(action)) {
        req.status = action;
        saveState();
        renderAll();
        showToast(`Solicitud ${req.id} actualizada a ${action.toUpperCase()}`);
    }
}

// MODAL DE EDICIÓN DE PRECIO Y NOTAS
function openEditReqModal(req) {
    document.getElementById('editReqId').value = req.id;
    document.getElementById('editReqPrice').value = req.totalPrice;
    document.getElementById('editReqNotes').value = req.notes || '';
    document.getElementById('editReqTitle').innerHTML = `<i class="fas fa-edit text-blue"></i> Editar Solicitud ${req.id}`;
    document.getElementById('adminEditReqModal').style.display = 'flex';
}

function closeEditReqModal() {
    document.getElementById('adminEditReqModal').style.display = 'none';
}

function handleEditReqSubmit(e) {
    e.preventDefault();
    const reqId = document.getElementById('editReqId').value;
    const newPrice = parseFloat(document.getElementById('editReqPrice').value);
    const newNotes = document.getElementById('editReqNotes').value;

    const req = appState.requests.find(r => r.id === reqId);
    if (req) {
        if (!isNaN(newPrice)) req.totalPrice = newPrice;
        req.notes = newNotes;
        saveState();
        closeEditReqModal();
        renderAll();
        showToast(`Solicitud ${reqId} actualizada con nuevos datos`);
    }
}

function renderAll() {
    renderVehicleSelectionGrid();
    calculateLiveQuote();
    renderDynamicCalendar();
    renderUserRequests();
    renderAdminPricing();
    renderAdminTable();
    updateCounts();
}

function updateCounts() {
    const badge = document.getElementById('userRequestCount');
    if (badge) badge.textContent = appState.requests.length;
}

// TOAST UTILITY
function showToast(msg) {
    const existing = document.querySelector('.toast-msg');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = msg;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}
