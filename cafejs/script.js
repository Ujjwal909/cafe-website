// Central State (Aap ise baad mein Supabase se sync kar sakte hain)
const state = {
  baseName: 'Flat White',
  basePrice: 180,
  sizeLabel: 'Small (240 ml)',
  sizePrice: 0,
  cupScale: 0.88,
  milkLabel: 'Farm Whole Milk',
  milkPrice: 0,
  flavourLabel: 'No Syrup (Pure Roast)',
  flavourPrice: 0,

  selectedTable: 'W1 · Window Table (2 Seats)',
  selectedDay: 'Friday',
  selectedSlot: '4:00 PM',
  reservedSummary: null,

  points: 120,
  rsvps: []
};

// Floor Map Data (Taken tables simulate real live occupancy)
const cafeTables = [
  { id: 'W1', name: 'Window Table', seats: '2 Seats', taken: false },
  { id: 'W2', name: 'Window Nook', seats: '2 Seats', taken: true },
  { id: 'W3', name: 'Corner Window', seats: '4 Seats', taken: false },
  { id: 'C1', name: 'Oak Booth', seats: '4 Seats', taken: false },
  { id: 'C2', name: 'Roaster Bench', seats: '2 Seats', taken: true },
  { id: 'C3', name: 'Garden Patio', seats: '4 Seats', taken: false }
];

// 1. Coffee Customizer Logic
function updateDrinkUI() {
  const total = state.basePrice + state.sizePrice + state.milkPrice + state.flavourPrice;

  document.getElementById('sleeve-drink').textContent = state.baseName;
  document.getElementById('sleeve-notes').textContent = `${state.sizeLabel.split(' ')[0]} · ${state.milkLabel.replace('Barista ', '').replace('Farm ', '')}`;
  document.getElementById('cup-graphic').style.transform = `scale(${state.cupScale})`;

  document.getElementById('summary-title').textContent = `${state.baseName} (${state.sizeLabel})`;
  document.getElementById('summary-sub').textContent = `${state.milkLabel} · ${state.flavourLabel}`;
  document.getElementById('live-price').textContent = `₹${total}`;
}

function bindPillGroup(containerId, callback) {
  const container = document.getElementById(containerId);
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    container.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    callback(btn);
  });
}

bindPillGroup('base-options', (btn) => {
  state.baseName = btn.dataset.name;
  state.basePrice = Number(btn.dataset.price);
  updateDrinkUI();
});

bindPillGroup('size-options', (btn) => {
  state.sizeLabel = btn.dataset.size;
  state.sizePrice = Number(btn.dataset.price);
  state.cupScale = Number(btn.dataset.scale);
  updateDrinkUI();
});

bindPillGroup('milk-options', (btn) => {
  state.milkLabel = btn.dataset.milk;
  state.milkPrice = Number(btn.dataset.price);
  updateDrinkUI();
});

bindPillGroup('flavour-options', (btn) => {
  state.flavourLabel = btn.dataset.flavour;
  state.flavourPrice = Number(btn.dataset.price);
  updateDrinkUI();
});

document.getElementById('add-drink-btn').addEventListener('click', () => {
  const total = state.basePrice + state.sizePrice + state.milkPrice + state.flavourPrice;
  const text = `${state.baseName} · ${state.sizeLabel} (${state.milkLabel}, ${state.flavourLabel}) — ₹${total}`;
  document.getElementById('slip-drink').textContent = text;
  document.getElementById('drink-feedback').textContent = 'Added to your Visit Slip below.';
  updateSlipCount();
});

// 2. Visual Table Floor Plan Logic
function renderTables() {
  const grid = document.getElementById('tables-grid');
  grid.innerHTML = '';

  cafeTables.forEach((t) => {
    const label = `${t.id} · ${t.name} (${t.seats})`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'table-seat';
    if (t.taken) btn.classList.add('taken');
    if (!t.taken && state.selectedTable === label) btn.classList.add('selected');

    btn.innerHTML = `<strong>${t.id} · ${t.name}</strong><span>${t.taken ? 'Reserved (X)' : t.seats}</span>`;
    btn.disabled = t.taken;

    btn.addEventListener('click', () => {
      state.selectedTable = label;
      document.getElementById('selected-seat-label').textContent = label;
      renderTables();
    });

    grid.appendChild(btn);
  });
}

bindPillGroup('day-options', (btn) => {
  state.selectedDay = btn.dataset.day;
});

bindPillGroup('slot-options', (btn) => {
  state.selectedSlot = btn.dataset.slot;
});

document.getElementById('reserve-table-btn').addEventListener('click', () => {
  const guest = document.getElementById('guest-name').value.trim() || 'Guest';
  state.reservedSummary = `${state.selectedTable} on ${state.selectedDay} at ${state.selectedSlot} (${guest})`;
  document.getElementById('slip-table').textContent = state.reservedSummary;
  document.getElementById('table-feedback').textContent = `Confirmed: ${state.reservedSummary}`;
  updateSlipCount();
});

// 3. Loyalty Points System
function updateLoyaltyUI() {
  document.getElementById('points-count').textContent = state.points;
  const pct = Math.min(100, Math.round((state.points / 150) * 100));
  document.getElementById('points-bar').style.width = `${pct}%`;

  const redeemBtn = document.getElementById('redeem-btn');
  const fifthStamp = document.getElementById('fifth-stamp');

  if (state.points >= 150) {
    redeemBtn.disabled = false;
    fifthStamp.classList.add('earned');
    document.getElementById('points-status').innerHTML = `<strong>Reward Unlocked!</strong> You can redeem a Free Cappuccino now.`;
    document.getElementById('slip-points').textContent = `${state.points} pts (Free Cappuccino ready to redeem)`;
  } else {
    redeemBtn.disabled = true;
    fifthStamp.classList.remove('earned');
    const diff = 150 - state.points;
    document.getElementById('points-status').innerHTML = `Just <strong>${diff} pts</strong> away from a Free Cappuccino!`;
    document.getElementById('slip-points').textContent = `${state.points} pts (${diff} pts to Free Cappuccino)`;
  }
}

document.getElementById('earn-visit-btn').addEventListener('click', () => {
  state.points += 30;
  document.getElementById('loyalty-feedback').textContent = '+30 pts credited for your café visit!';
  updateLoyaltyUI();
});

document.getElementById('redeem-btn').addEventListener('click', () => {
  if (state.points < 150) return;
  state.points -= 150;
  const voucher = 'FREE-CAP-' + Math.floor(100 + Math.random() * 900);
  document.getElementById('loyalty-feedback').textContent = `Redeemed! Show voucher code ${voucher} at the espresso bar.`;
  updateLoyaltyUI();
});

// 4. Events & RSVP Logic
document.querySelectorAll('.rsvp-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const eventName = btn.dataset.event;
    const targetSpan = document.getElementById(btn.dataset.target);
    let count = Number(btn.dataset.count);

    if (btn.classList.contains('rsvped')) {
      btn.classList.remove('rsvped', 'btn-dark');
      btn.classList.add('btn-outline');
      btn.textContent = 'RSVP';
      targetSpan.textContent = `${count} spots left`;
      state.rsvps = state.rsvps.filter((item) => item !== eventName);
    } else {
      btn.classList.add('rsvped', 'btn-dark');
      btn.classList.remove('btn-outline');
      btn.textContent = 'Going ✓';
      targetSpan.textContent = `${count - 1} spots left`;
      state.rsvps.push(eventName);
    }

    document.getElementById('slip-events').textContent =
      state.rsvps.length ? state.rsvps.join(' · ') : 'None selected yet';
    updateSlipCount();
  });
});

function updateSlipCount() {
  let count = 1; // Default drink
  if (state.reservedSummary) count += 1;
  count += state.rsvps.length;
  document.getElementById('nav-slip-count').textContent = count;
}

// Init
updateDrinkUI();
renderTables();
updateLoyaltyUI();

const MEMBER_KEY = 'default-guest';

// Selected day + slot ke hisaab se booked tables fetch karna
async function loadBookedTablesForSlot() {
  const { data, error } = await window.cafeDb
    .from('cafe_table_bookings')
    .select('table_code')
    .eq('day_name', state.selectedDay)
    .eq('time_slot', state.selectedSlot);

  if (error) {
    console.error('Error loading bookings:', error.message);
    return;
  }

  const bookedCodes = new Set((data || []).map((row) => row.table_code));
  cafeTables.forEach((t) => {
    t.taken = bookedCodes.has(t.id);
  });

  // Agar pehle se selected table ab booked ho chuki hai toh agla open table choose karein
  const currentId = state.selectedTable.split(' · ')[0];
  if (bookedCodes.has(currentId)) {
    const firstOpen = cafeTables.find((t) => !t.taken);
    if (firstOpen) {
      state.selectedTable = `${firstOpen.id} · ${firstOpen.name} (${firstOpen.seats})`;
      document.getElementById('selected-seat-label').textContent = state.selectedTable;
    }
  }

  renderTables();
}

// Loyalty points database se load karna
async function loadLoyaltyPoints() {
  const { data, error } = await window.cafeDb
    .from('cafe_loyalty')
    .select('points')
    .eq('member_key', MEMBER_KEY)
    .maybeSingle();

  if (error) {
    console.error('Error loading points:', error.message);
    return;
  }

  if (data) {
    state.points = data.points;
    updateLoyaltyUI();
  }
}

// Loyalty points database mein save karna
async function saveLoyaltyPoints(newPoints) {
  const { error } = await window.cafeDb
    .from('cafe_loyalty')
    .upsert({
      member_key: MEMBER_KEY,
      guest_name: document.getElementById('guest-name')?.value.trim() || 'Ujjwal',
      points: newPoints,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error saving points:', error.message);
    document.getElementById('loyalty-feedback').textContent = 'Points save nahi ho paaye, dubara try karein.';
    return false;
  }
  return true;
}

// Table reserve karne par database mein insert karna
async function reserveTableInBackend() {
  const guest = document.getElementById('guest-name').value.trim() || 'Guest';
  const tableCode = state.selectedTable.split(' · ')[0];

  const { error } = await window.cafeDb
    .from('cafe_table_bookings')
    .insert({
      guest_name: guest,
      table_code: tableCode,
      day_name: state.selectedDay,
      time_slot: state.selectedSlot
    });

  if (error) {
    if (error.code === '23505') {
      document.getElementById('table-feedback').textContent = 'Yeh table is day aur slot par pehle se book ho chuki hai!';
      await loadBookedTablesForSlot();
    } else {
      document.getElementById('table-feedback').textContent = `Booking error: ${error.message}`;
    }
    return;
  }

  state.reservedSummary = `${state.selectedTable} on ${state.selectedDay} at ${state.selectedSlot} (${guest})`;
  document.getElementById('slip-table').textContent = state.reservedSummary;
  document.getElementById('table-feedback').textContent = `Confirmed & saved: ${state.reservedSummary}`;
  updateSlipCount();
  await loadBookedTablesForSlot();
}

// Event RSVP toggle ko database mein sync karna
async function toggleEventRsvpInBackend(eventName, isGoing) {
  const guest = document.getElementById('guest-name')?.value.trim() || 'Ujjwal';

  if (isGoing) {
    const { error } = await window.cafeDb
      .from('cafe_rsvps')
      .upsert(
        { event_name: eventName, guest_name: guest },
        { onConflict: 'event_name,guest_name' }
      );
    if (error) console.error('RSVP insert error:', error.message);
  } else {
    const { error } = await window.cafeDb
      .from('cafe_rsvps')
      .delete()
      .eq('event_name', eventName)
      .eq('guest_name', guest);
    if (error) console.error('RSVP delete error:', error.message);
  }
}

// Initial backend hydration
async function initCafeBackend() {
  await Promise.all([loadBookedTablesForSlot(), loadLoyaltyPoints()]);
}