/* Laboratory administration demo. All records and edits live in this page session. */
(function initAdminDashboard() {
  'use strict';

  const shell = document.querySelector('[data-admin]');
  if (!shell) return;

  const root = document.documentElement;
  const find = (selector, within = shell) => within.querySelector(selector);
  const all = (selector, within = shell) => [...within.querySelectorAll(selector)];
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const icon = (glyph) => '<span class="admin-icon" aria-hidden="true">&#x' + glyph + ';</span>';
  const integer = new Intl.NumberFormat('en-IN');
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const dayFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
  const longDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
  const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' });
  const clockFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
  const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const rangeOptions = [7, 30, 90, 180];
  const rangeChoices = rangeOptions.map(days => [String(days), 'Last ' + days + ' days']);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dateKey = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const fromKey = (key) => new Date(key + 'T12:00:00');
  const shiftDate = (date, offset) => {
    const result = new Date(date);
    result.setDate(result.getDate() + offset);
    return result;
  };
  const now = dateKey(today);
  const displayDate = (key) => key ? longDate.format(fromKey(key)) : '—';
  const empty = (text) => '<p class="admin-empty">' + escape(text) + '</p>';
  const matches = (text, query) => text.toLowerCase().includes(query.trim().toLowerCase());
  const options = (items, selected = '') => items.map(entry => {
    const [value, title] = Array.isArray(entry) ? entry : [entry, entry];
    return '<option value="' + escape(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + escape(title) + '</option>';
  }).join('');

  const stages = ['Requested', 'Sample Collected', 'Processing', 'Quality Review', 'Completed'];
  const appointmentStates = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];
  const collectionStates = ['Requested', 'Assigned', 'Collected', 'Cancelled'];
  const reportStates = ['Pending', 'Processing', 'Under Review', 'Ready'];
  const categories = ['Blood Tests', 'Diabetes', 'Thyroid', 'Heart Health', 'Vitamins', 'Liver & Kidney'];
  const topics = {
    Appointments: ['f274', 'appointments'],
    Reports: ['f15c', 'reports'],
    Chat: ['f086', 'chat'],
    Collection: ['f015', 'collections'],
    Workflow: ['f492', 'tests'],
    Patients: ['f0c0', 'patients'],
    Packages: ['f46d', 'packages']
  };

  function createData() {
    const catalogue = [
      ['CBC', 'Complete Blood Count', 0, 350], ['ESR', 'ESR Test', 0, 260], ['FBS', 'Fasting Blood Glucose', 1, 150],
      ['A1C', 'HbA1c', 1, 600], ['THY', 'Thyroid Profile', 2, 800], ['TSH', 'TSH Test', 2, 400],
      ['LIP', 'Lipid Profile', 3, 750], ['CRP', 'High-Sensitivity CRP', 3, 650], ['VTD', 'Vitamin D', 4, 900],
      ['B12', 'Vitamin B12', 4, 700], ['LFT', 'Liver Function Test', 5, 820], ['KFT', 'Kidney Function Test', 5, 680]
    ].map(([id, name, category, price]) => ({ id, name, category: categories[category], price }));
    const packages = [
      ['PK-101', 'Essential Health Check', ['CBC', 'FBS', 'LIP'], 1490, 'Active'],
      ['PK-102', 'Comprehensive Wellness', ['CBC', 'A1C', 'LIP', 'THY', 'LFT', 'KFT'], 3290, 'Active'],
      ['PK-103', 'Heart Health Screen', ['LIP', 'CRP', 'A1C'], 1890, 'Active'],
      ['PK-104', 'Nutrient Profile', ['B12', 'VTD', 'CBC'], 2180, 'Inactive'],
      ['PK-105', 'Thyroid & Metabolic Check', ['THY', 'A1C', 'FBS'], 1640, 'Active'],
      ['PK-106', 'Liver & Kidney Profile', ['LFT', 'KFT', 'CBC'], 1975, 'Active']
    ].map(([id, name, included, price, status]) => ({ id, name, included, price, status }));
    const patients = Array.from({ length: 74 }, (_, i) => ({
      id: 'PT-' + (1001 + i), name: 'Demo Patient ' + String(i + 1).padStart(2, '0'),
      contact: 'Contact withheld in demo', status: i % 9 === 0 ? 'Inactive' : 'Active'
    }));
    const appointments = [];
    const tests = [];
    const reports = [];
    const collections = [];
    const portal = [];
    let seed = 402;
    const roll = (max) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * max);
    };
    const pick = (items) => items[roll(items.length)];
    for (let offset = 6; offset >= -372; offset--) {
      const day = dateKey(shiftDate(today, offset));
      const count = offset >= 0 ? 2 + roll(3) : roll(6);
      for (let visit = 0; visit < count; visit++) {
        const index = appointments.length;
        const cohort = offset < -65 ? patients.slice(0, 46) : offset < -23 ? patients.slice(0, 60) : patients;
        const patient = pick(cohort);
        const order = roll(5) === 0 ? pick(packages) : pick(catalogue);
        const home = roll(4) === 0;
        const time = pick(['8:00 AM', '9:30 AM', '11:00 AM', '1:30 PM', '3:00 PM']);
        const status = offset > 0 ? pick(['Pending', 'Confirmed']) : offset < -12
          ? pick(['Completed', 'Completed', 'Completed', 'Completed', 'Cancelled']) : pick(appointmentStates);
        const appointment = {
          id: 'AP-' + (1001 + index), patient: patient.id, item: order.id, price: order.price, date: day, time,
          type: home ? 'Home collection' : 'Lab visit', status
        };
        appointments.push(appointment);
        if (home) {
          const map = { Pending: 'Requested', Confirmed: 'Assigned', 'In Progress': 'Assigned', Completed: 'Collected', Cancelled: 'Cancelled' };
          collections.push({
            id: 'HC-' + (2001 + index), appointment, area: pick(['Central demo zone', 'North demo zone', 'South demo zone', 'West demo zone']),
            collector: 'Demo Collection Team ' + (roll(3) + 1), status: map[status]
          });
        }
        if (offset > 0 || status === 'Cancelled') continue;
        const componentIds = order.included || [order.id];
        for (const component of componentIds) {
          const lab = catalogue.find(entry => entry.id === component);
          const current = offset < -12 ? (roll(10) < 9 ? 'Completed' : pick(stages)) : pick(stages);
          const test = {
            id: 'LT-' + (4001 + tests.length), appointment, lab, date: day, status: current,
            priority: roll(6) === 0 ? 'Priority' : 'Routine', team: 'Demo Lab Team ' + (roll(3) + 1)
          };
          tests.push(test);
          reports.push({
            id: 'RP-' + (6001 + reports.length), test,
            status: ({ Requested: 'Pending', 'Sample Collected': 'Pending', Processing: 'Processing', 'Quality Review': 'Under Review', Completed: 'Ready' })[current],
            completed: current === 'Completed' ? day : ''
          });
        }
      }
      if (offset <= 0) portal.push({ date: day, logins: 11 + roll(45), downloads: 3 + roll(25) });
    }

    const minutesAgo = (minutes) => Date.now() - minutes * 60000;
    const conversations = [
      ['SUP-101', 'Demo Patient Support', 'Patient Support', 'Support coordinator', true, 2, 'Can you check the sample booking queue?', 'I can review the demo appointment list.'],
      ['LAB-202', 'Demo Processing Team', 'Laboratory Team', 'Lab workflow coordinator', true, 1, 'The example workflow is ready for review.', 'Thanks. I’ll check the open stages.'],
      ['SUP-303', 'Demo Collection Desk', 'Patient Support', 'Collection coordinator', false, 0, 'The next demo collection window is available to review.', 'I’ll check the requests list.'],
      ['LAB-404', 'Demo Reports Team', 'Laboratory Team', 'Report coordinator', false, 0, 'Please review the sample report queue.', 'I’ll open report monitoring.']
    ].map(([id, name, category, role, online, unread, input, reply], i) => ({
      id, name, category, role, online, unread, attachment: false, typing: false,
      messages: [
        { from: 'contact', text: input, time: minutesAgo(170 + i * 60) },
        { from: 'admin', text: reply, time: minutesAgo(155 + i * 60) },
        ...(unread ? [{ from: 'contact', text: 'The workspace now includes a new synthetic update.', time: minutesAgo(12 + i * 20) }] : [])
      ]
    }));
    const noticeRows = [
      ['Appointments', 'New appointment request', appointments[0].id + ' entered the demo booking queue.'],
      ['Reports', 'Sample report ready', reports.find(report => report.status === 'Ready').id + ' is ready in the demo workflow.'],
      ['Collection', 'Home collection request', collections[0].id + ' is in the scheduling queue.'],
      ['Chat', 'New support message', 'Demo Patient Support added a sample message.'],
      ['Workflow', 'Test workflow update', 'Sample orders were added to the quality review queue.']
    ];
    const notices = noticeRows.map(([category, title, text], i) => ({
      id: i + 1, category, title, text, time: minutesAgo((i + 1) * 14), read: i > 2
    }));
    const activity = notices.map(({ category, title, text, time }) => ({ category, title, text, time }));
    return { catalogue, packages, patients, appointments, tests, reports, collections, portal, conversations, notices, activity };
  }

  const data = createData();
  const patientById = new Map(data.patients.map(patient => [patient.id, patient]));
  const itemById = new Map([...data.catalogue, ...data.packages].map(item => [item.id, item]));
  const appointmentsByPatient = new Map(data.patients.map(patient => [patient.id, []]));
  for (const appointment of data.appointments) appointmentsByPatient.get(appointment.patient).push(appointment);
  const reportByTest = new Map(data.reports.map(report => [report.test.id, report]));
  const collectionByAppointment = new Map(data.collections.map(collection => [collection.appointment.id, collection]));
  const patientName = (appointment) => patientById.get(appointment.patient).name;
  const orderName = (appointment) => itemById.get(appointment.item).name;
  const group = (items, first, last) => items.filter(item => item.date >= first && item.date <= last);
  const period = (days, previous = 0) => [
    dateKey(shiftDate(today, 1 - days - previous)), dateKey(shiftDate(today, -previous))
  ];
  const receipts = (entries) => entries.reduce((sum, item) => sum + (item.status === 'Completed' ? item.price : 0), 0);
  const timeAgo = (time) => {
    const minutes = Math.floor((Date.now() - time) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return relative.format(-minutes, 'minute');
    if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), 'hour');
    return relative.format(-Math.floor(minutes / 1440), 'day');
  };

  const defaults = { range: 30, grid: true, collapsed: false, appointments: true, reports: true, chat: true };
  let prefs = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem('vitala-admin-display'));
    if (saved) {
      for (const key of Object.keys(defaults)) {
        if (typeof defaults[key] === 'boolean' && typeof saved[key] === 'boolean') prefs[key] = saved[key];
      }
      if (rangeOptions.includes(saved.range)) prefs.range = saved.range;
    }
  } catch { /* The workspace can run without storage. */ }
  let range = prefs.range;
  let operator = 'Administrator';
  let currentView = 'overview';
  let toastTimer;
  let nextNotice = data.notices.length + 1;

  const views = new Map(all('[data-admin-view]').map(view => [view.dataset.adminView, view]));
  const titles = new Map(all('.admin-nav [data-admin-route]').map(link => [link.dataset.adminRoute, link.getAttribute('aria-label')]));
  const sidebar = find('.admin-sidebar');
  const sidebarButton = find('[data-admin-sidebar-toggle]');
  const sidebarTooltip = find('[data-admin-nav-tooltip]');
  const backdrop = find('.admin-backdrop');
  const workspace = find('.admin-workspace');
  const compactSidebar = matchMedia('(max-width: 54.999rem)');
  const searchDialog = find('[data-admin-search]');
  const detailDialog = find('[data-admin-detail]');
  const searchInput = find('[data-admin-global-query]');
  const noticesMenu = find('[data-admin-notice-menu]');
  const profileMenu = find('[data-admin-profile-menu]');
  const panelLinks = [noticesMenu, profileMenu];
  let collapsed = prefs.collapsed;
  let drawerOpen = false;

  function toast(message) {
    const status = find('[data-admin-toast]');
    status.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { status.textContent = ''; }, 3500);
  }

  function badge(status) {
    const success = ['Active', 'Completed', 'Collected', 'Confirmed', 'Ready'];
    const warning = ['Pending', 'Requested', 'Under Review', 'Quality Review', 'Priority'];
    const neutral = ['Cancelled', 'Inactive', 'Routine'];
    const type = success.includes(status) ? 'success' : warning.includes(status) ? 'warning' : neutral.includes(status) ? 'neutral' : 'info';
    return '<span class="admin-badge admin-badge--' + type + '">' + escape(status) + '</span>';
  }

  function optionButton(label, attrs) {
    return '<button class="btn btn-outline btn-sm" type="button" ' + attrs + '>' + escape(label) + '</button>';
  }

  function csv(name, headings, rows) {
    const cell = (value) => {
      const text = String(value ?? '');
      const safe = /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    const content = [headings, ...rows].map(row => row.map(cell).join(',')).join('\r\n');
    const href = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = name + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    toast('Synthetic CSV prepared.');
  }

  function addActivity(category, title, text, notify = true) {
    const event = { category, title, text, time: Date.now() };
    data.activity.unshift(event);
    if (notify) data.notices.unshift({ ...event, id: nextNotice++, read: false });
  }

  function syncSidebar() {
    const compact = compactSidebar.matches;
    const isCollapsed = !compact && collapsed;
    shell.toggleAttribute('data-collapsed', isCollapsed);
    sidebarTooltip.hidden = true;
    shell.toggleAttribute('data-drawer-open', compact && drawerOpen);
    sidebar.inert = compact && !drawerOpen;
    workspace.inert = compact && drawerOpen;
    backdrop.hidden = !compact || !drawerOpen;
    const label = compact ? 'Open navigation' : collapsed ? 'Expand navigation' : 'Collapse navigation';
    sidebarButton.setAttribute('aria-label', label);
    sidebarButton.title = label;
    sidebarButton.setAttribute('aria-expanded', String(compact ? drawerOpen : !collapsed));
    if (compact && drawerOpen) {
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
    } else {
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
    }
  }

  function showSidebarTooltip(event) {
    if (!shell.hasAttribute('data-collapsed')) return;
    const link = event.currentTarget;
    sidebarTooltip.textContent = link.getAttribute('aria-label');
    sidebarTooltip.style.insetBlockStart = Math.min(innerHeight - 42, link.getBoundingClientRect().top + 2) + 'px';
    sidebarTooltip.hidden = false;
  }
  for (const link of all('.admin-nav-link')) {
    link.addEventListener('focus', showSidebarTooltip);
    link.addEventListener('pointerenter', showSidebarTooltip);
    link.addEventListener('blur', () => { sidebarTooltip.hidden = true; });
    link.addEventListener('pointerleave', () => { sidebarTooltip.hidden = true; });
  }
  find('.admin-sidebar-scroll').addEventListener('scroll', () => { sidebarTooltip.hidden = true; });

  function closeSidebar(focus = false) {
    if (!drawerOpen) return;
    drawerOpen = false;
    syncSidebar();
    if (focus) sidebarButton.focus();
  }

  sidebarButton.addEventListener('click', () => {
    if (compactSidebar.matches) {
      drawerOpen = true;
      syncSidebar();
      find('.admin-sidebar [data-admin-drawer-close]').focus();
    } else {
      collapsed = !collapsed;
      syncSidebar();
    }
  });
  for (const button of all('[data-admin-drawer-close]')) button.addEventListener('click', () => closeSidebar(true));
  compactSidebar.addEventListener('change', () => {
    drawerOpen = false;
    syncSidebar();
  });

  function navigate(view, focus = true, updateUrl = true) {
    const target = views.has(view) ? view : 'overview';
    if (updateUrl && location.hash !== '#' + target) history.pushState({}, '', '#' + target);
    currentView = target;
    for (const [id, element] of views) element.hidden = id !== target;
    for (const link of all('.admin-nav [data-admin-route]')) {
      if (link.dataset.adminRoute === target) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    find('[data-admin-title]').textContent = titles.get(target);
    closeSidebar();
    panelLinks.forEach(menu => { menu.open = false; });
    if (target === 'chat' && !chatOpened && !mobileChat.matches) markActiveConversation();
    refreshView();
    if (focus) {
      window.scrollTo(0, 0);
      find('h2', views.get(target)).focus({ preventScroll: true });
    }
  }

  function viewFromUrl() {
    const hash = location.hash.slice(1);
    return hash === 'records' ? 'tests' : views.has(hash) ? hash : 'overview';
  }

  window.addEventListener('popstate', () => navigate(viewFromUrl(), true, false));
  window.addEventListener('hashchange', () => {
    if (currentView !== viewFromUrl()) navigate(viewFromUrl(), true, false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (drawerOpen) closeSidebar(true);
      else panelLinks.forEach(menu => { if (menu.open) { menu.open = false; find('summary', menu).focus(); } });
    }
    if (event.key === 'Tab' && drawerOpen) {
      const links = all('a[href], button', sidebar).filter(element => element.getClientRects().length);
      const first = links[0];
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !detailDialog.open && !drawerOpen) {
      event.preventDefault();
      openSearch();
    }
  });
  document.addEventListener('click', event => {
    const path = event.composedPath();
    for (const menu of panelLinks) if (menu.open && !path.includes(menu)) menu.open = false;
  });


  const column = (title, value, type = '') => ({ title, value, type });
  const dataTable = {
    appointments: {
      title: 'Appointments', singular: 'Appointment', records: data.appointments, states: appointmentStates, date: a => a.date,
      columns: [
        column('Appointment ID', a => a.id, 'reference'), column('Patient', a => patientName(a)), column('Test / Package', a => orderName(a)),
        column('Date', a => a.date, 'date'), column('Time', a => a.time, 'time'), column('Collection Type', a => a.type), column('Status', a => a.status, 'status')
      ]
    },
    patients: {
      title: 'Patient Directory', singular: 'Patient', records: data.patients, states: ['Active', 'Inactive'],
      columns: [
        column('Patient ID', a => a.id, 'reference'), column('Demo Patient Name', a => a.name), column('Contact Placeholder', a => a.contact),
        column('Appointment Count', a => appointmentsByPatient.get(a.id).length, 'count'),
        column('Last Visit', a => appointmentsByPatient.get(a.id).find(visit => visit.date <= now && visit.status === 'Completed')?.date || '', 'date'),
        column('Status', a => a.status, 'status')
      ]
    },
    packages: {
      title: 'Health Packages', singular: 'Health package', records: data.packages, states: ['Active', 'Inactive'],
      columns: [
        column('Package', a => a.name), column('Included Tests', a => a.included.length, 'count'),
        column('Illustrative Price', a => a.price, 'money'), column('Bookings', a => data.appointments.filter(visit => visit.item === a.id && visit.status !== 'Cancelled').length, 'count'),
        column('Availability', a => a.status, 'status')
      ]
    },
    reports: {
      title: 'Report Queue', singular: 'Report', records: data.reports, states: reportStates, date: a => a.test.date,
      columns: [
        column('Report ID', a => a.id, 'reference'), column('Demo Patient', a => patientName(a.test.appointment)), column('Test Name', a => a.test.lab.name),
        column('Collection Date', a => a.test.date, 'date'), column('Report Status', a => a.status, 'status'),
        column('Completion Date', a => a.completed, 'date')
      ]
    }
  };

  const tableState = {};
  const pageSize = 7;
  const configuration = (name) => dataTable[name];
  function human(value, type) {
    if (type === 'date') return displayDate(value);
    if (type === 'money') return money.format(value);
    if (type === 'count') return integer.format(value);
    return value;
  }
  function displayCell(value, type) {
    if (type === 'status') return badge(value);
    if (['reference', 'date', 'money', 'time'].includes(type)) return '<bdi>' + escape(human(value, type)) + '</bdi>';
    return escape(human(value, type));
  }
  function filtersMarkup(key, states, date) {
    const captions = { appointments: 'appointments', patients: 'patients', packages: 'packages', reports: 'reports', collections: 'requests', tests: 'tests' };
    return '<div class="admin-filters">' +
      '<label class="form-field"><span>Search ' + captions[key] + '</span><input class="form-control" type="search" data-admin-query placeholder="Name or reference"></label>' +
      '<label class="form-field"><span>' + (key === 'tests' ? 'Stage' : 'Status') + '</span><select class="form-control" data-admin-status>' + options([['', key === 'tests' ? 'All stages' : 'All statuses'], ...states]) + '</select></label>' +
      (date ? '<label class="form-field"><span>Date</span><input class="form-control" type="date" data-admin-date></label>' : '') + '</div>';
  }

  function paginationControls() {
    return '<div class="admin-pagination"><p role="status" data-admin-result-count></p><div class="admin-actions">' +
      optionButton('Previous', 'data-admin-page="-1" disabled') + optionButton('Next', 'data-admin-page="1" disabled') + '</div></div>';
  }

  function pagination(host, state, size, matches, noun = 'records') {
    const last = Math.max(0, Math.ceil(matches / size) - 1);
    state.page = Math.min(Math.max(0, state.page), last);
    const start = state.page * size;
    find('[data-admin-result-count]', host).textContent = matches ? 'Showing ' + integer.format(start + 1) + '–' + integer.format(Math.min(start + size, matches)) + ' of ' + integer.format(matches) : '0 ' + noun;
    find('[data-admin-page="-1"]', host).disabled = state.page === 0;
    find('[data-admin-page="1"]', host).disabled = state.page >= last;
    return start;
  }

  function renderTable(name) {
    const host = tableState[name].host;
    const state = tableState[name];
    const config = configuration(name);
    const query = find('[data-admin-query]', host).value;
    const status = find('[data-admin-status]', host).value;
    const date = find('[data-admin-date]', host)?.value;
    const property = config.columns[state.sort];
    const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
    const comparable = (entry) => {
      const value = property.value(entry);
      if (property.type === 'time') {
        const [hours, minutes, meridiem] = String(value).split(/[: ]/);
        return (Number(hours) % 12 + (meridiem === 'PM' ? 12 : 0)) * 60 + Number(minutes);
      }
      return value;
    };
    state.matches = config.records.filter(entry =>
      (!status || entry.status === status) && (!date || config.date(entry) === date) &&
      matches([entry.id, entry.patient, ...config.columns.map(field => human(field.value(entry), field.type))].join(' '), query));
    state.matches.sort((a, b) => collator.compare(comparable(a), comparable(b)) * state.order);
    for (const [index, heading] of all('th[data-admin-sort-col]', host).entries()) {
      if (index === state.sort) heading.setAttribute('aria-sort', state.order === 1 ? 'ascending' : 'descending');
      else heading.removeAttribute('aria-sort');
    }
    const start = pagination(host, state, pageSize, state.matches.length);
    const tbody = find('tbody', host);
    tbody.innerHTML = state.matches.slice(start, start + pageSize).map(entry => '<tr>' +
      config.columns.map((field, index) => {
        const cell = displayCell(field.value(entry), field.type);
        return index === 0 ? '<th scope="row">' + cell + '</th>' : '<td>' + cell + '</td>';
      }).join('') + '<td>' + optionButton('Details', 'data-admin-open="' + name + ':' + entry.id + '" aria-label="Details for ' + escape(entry.id) + '"') + '</td></tr>').join('') ||
      '<tr><td colspan="' + (config.columns.length + 1) + '">' + empty('No demo records match these filters.') + '</td></tr>';
    find('[data-admin-table-export]', host).disabled = state.matches.length === 0;
  }

  function setupTable(name, config) {
    const host = find('[data-admin-table="' + name + '"]');
    const tableTitle = 'admin-table-' + name;
    host.className = 'admin-surface admin-table-panel';
    host.innerHTML = '<div class="admin-panel-heading"><h3 id="' + tableTitle + '">' + escape(config.title) + '</h3>' +
      optionButton('Export CSV', 'data-admin-table-export') + '</div>' +
      filtersMarkup(name, config.states, config.date) +
      '<div class="admin-table-wrap" role="region" aria-labelledby="' + tableTitle + '" tabindex="0"><table class="admin-table"><thead><tr>' +
      config.columns.map((field, index) => '<th scope="col" data-admin-sort-col><button type="button" data-admin-sort="' + index + '">' +
        escape(field.title) + ' <span aria-hidden="true">↕</span></button></th>').join('') +
      '<th scope="col">Actions</th></tr></thead><tbody></tbody></table></div>' + paginationControls();
    const state = { host, page: 0, sort: name === 'appointments' ? 3 : name === 'reports' ? 3 : 0, order: name === 'appointments' || name === 'reports' ? -1 : 1, matches: [] };
    tableState[name] = state;
    const filter = () => { state.page = 0; renderTable(name); };
    find('[data-admin-query]', host).addEventListener('input', filter);
    find('[data-admin-status]', host).addEventListener('change', filter);
    find('[data-admin-date]', host)?.addEventListener('change', filter);
    host.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-admin-sort')) {
        const sort = Number(button.dataset.adminSort);
        state.order = state.sort === sort ? -state.order : 1;
        state.sort = sort;
        filter();
      }
      if (button.hasAttribute('data-admin-page')) {
        state.page += Number(button.dataset.adminPage);
        renderTable(name);
        if (button.disabled) {
          const count = find('[data-admin-result-count]', host);
          count.setAttribute('tabindex', '-1');
          count.focus();
        }
      }
      if (button.hasAttribute('data-admin-table-export')) {
        csv('vitala-demo-' + name, config.columns.map(field => field.title),
          state.matches.map(entry => config.columns.map(field => field.value(entry))));
      }
    });
  }

  const workflow = find('[data-admin-workflow]');
  const stageLimits = {};
  function renderWorkflow() {
    const query = find('[data-admin-query]', workflow).value;
    const status = find('[data-admin-status]', workflow).value;
    const priority = find('[data-admin-priority]', workflow).value;
    const results = data.tests.filter(test => (!status || status === test.status) && (!priority || priority === test.priority) &&
      matches([test.id, test.lab.name, test.team].join(' '), query));
    find('[data-admin-workflow-count]', workflow).textContent = integer.format(results.length) + ' matching demo orders';
    const board = find('[data-admin-board]', workflow);
    board.innerHTML = results.length ? stages.filter(stage => !status || stage === status).map(stage => {
      const rows = results.filter(test => test.status === stage);
      const limit = stageLimits[stage] || 4;
      return '<section class="admin-lane"><div class="admin-panel-heading"><h4>' + escape(stage) + '</h4><bdi>' + integer.format(rows.length) + '</bdi></div>' +
        rows.slice(0, limit).map(test => '<article class="admin-work-order"><span class="admin-reference">' + test.id + '</span><h5>' + escape(test.lab.name) +
          '</h5><p>' + escape(test.team) + '</p><p><bdi>' + displayDate(test.date) + '</bdi></p><div class="admin-actions">' + badge(test.priority) +
          optionButton('Details', 'data-admin-open="tests:' + test.id + '" aria-label="Details for ' + test.id + '"') + '</div></article>').join('') +
        (rows.length > limit ? optionButton('Show more orders', 'data-admin-stage-more="' + escape(stage) + '"') : '') +
        (!rows.length ? empty('No orders at this stage.') : '') + '</section>';
    }).join('') : empty('No demo orders match these filters.');
  }

  function setupWorkflow() {
    workflow.className = 'admin-workflow';
    workflow.innerHTML = '<div class="admin-surface"><div class="admin-panel-heading"><h3>Test Orders</h3><p role="status" data-admin-workflow-count></p></div>' +
      filtersMarkup('tests', stages) + '<label class="form-field admin-priority"><span>Priority</span><select class="form-control" data-admin-priority>' +
      options([['', 'All priorities'], 'Routine', 'Priority']) + '</select></label></div>' +
      '<div class="admin-board" role="region" aria-label="Laboratory workflow stages" tabindex="0" data-admin-board></div>';
    find('[data-admin-query]', workflow).addEventListener('input', renderWorkflow);
    for (const select of all('select', workflow)) select.addEventListener('change', renderWorkflow);
    workflow.addEventListener('click', event => {
      const more = event.target.closest('[data-admin-stage-more]');
      if (more) {
        const stage = more.dataset.adminStageMore;
        stageLimits[stage] = (stageLimits[stage] || 4) + 4;
        renderWorkflow();
        const lane = all('.admin-lane', workflow).find(item => find('h4', item).textContent === stage);
        find('[data-admin-stage-more]', lane)?.focus();
      }
    });
  }

  const collectionsHost = find('[data-admin-collections]');
  const collectionView = { page: 0, selected: '', matches: [] };

  function summaryCards(entries, host) {
    host.innerHTML = entries.map(([label, value]) => '<div class="admin-surface admin-summary"><p>' + escape(label) + '</p><strong><bdi>' + escape(value) + '</bdi></strong></div>').join('');
  }

  function renderCollectionDetail() {
    const target = find('[data-admin-collection-detail]');
    const entry = collectionView.matches.find(item => item.id === collectionView.selected);
    if (!entry) {
      target.innerHTML = '<h3>Request details</h3>' + empty('Choose a request to view its details.');
      return;
    }
    target.innerHTML = '<div class="admin-panel-heading"><h3>Request Details</h3>' + badge(entry.status) + '</div>' +
      facts([['Request', entry.id], ['Demo patient', patientName(entry.appointment)], ['Area / City', entry.area],
        ['Preferred date', displayDate(entry.appointment.date)], ['Preferred time', entry.appointment.time], ['Assigned collector', entry.collector]]) +
      optionButton('Update demo status', 'data-admin-open="collections:' + entry.id + '"');
  }

  function renderCollections() {
    const query = find('[data-admin-query]', collectionsHost).value;
    const status = find('[data-admin-status]', collectionsHost).value;
    const date = find('[data-admin-date]', collectionsHost).value;
    const results = data.collections.filter(entry => (!status || status === entry.status) &&
      (!date || entry.appointment.date === date) && matches([entry.id, patientName(entry.appointment), entry.area, entry.collector].join(' '), query));
    collectionView.matches = results;
    const start = pagination(collectionsHost, collectionView, 6, results.length, 'requests');
    const visible = results.slice(start, start + 6);
    if (!visible.some(item => item.id === collectionView.selected)) collectionView.selected = visible[0]?.id || '';
    find('[data-admin-collection-list]', collectionsHost).innerHTML = visible.map(entry =>
      '<button class="admin-collection-row" type="button" data-admin-collection-select="' + entry.id + '" aria-pressed="' + (entry.id === collectionView.selected) +
      '"><span><strong>' + escape(patientName(entry.appointment)) + '</strong><span>' + escape(entry.area) + ' · ' + displayDate(entry.appointment.date) +
      '</span><bdi>' + entry.id + '</bdi></span>' + badge(entry.status) + '</button>').join('') || empty('No collection requests match these filters.');
    summaryCards([
      ['Upcoming requests', integer.format(data.collections.filter(entry => entry.appointment.date >= now && entry.status === 'Requested').length)],
      ['Upcoming assignments', integer.format(data.collections.filter(entry => entry.appointment.date >= now && entry.status === 'Assigned').length)],
      ['Collections completed', integer.format(data.collections.filter(entry => entry.status === 'Collected').length)]
    ], find('[data-admin-collection-summary]'));
    renderCollectionDetail();
  }

  function setupCollections() {
    collectionsHost.className = 'admin-collection-layout';
    collectionsHost.innerHTML = '<section class="admin-surface"><h3>Collection Requests</h3>' + filtersMarkup('collections', collectionStates, true) +
      '<div data-admin-collection-list></div>' + paginationControls() + '</section><section class="admin-surface" data-admin-collection-detail></section>';
    const filter = () => { collectionView.page = 0; renderCollections(); };
    find('[data-admin-query]', collectionsHost).addEventListener('input', filter);
    find('[data-admin-status]', collectionsHost).addEventListener('change', filter);
    find('[data-admin-date]', collectionsHost).addEventListener('change', filter);
    collectionsHost.addEventListener('click', event => {
      const item = event.target.closest('[data-admin-collection-select]');
      if (item) {
        collectionView.selected = item.dataset.adminCollectionSelect;
        for (const button of all('[data-admin-collection-select]', collectionsHost)) button.setAttribute('aria-pressed', String(item === button));
        renderCollectionDetail();
      }
      const pageButton = event.target.closest('[data-admin-page]');
      if (pageButton) {
        collectionView.page += Number(pageButton.dataset.adminPage);
        renderCollections();
      }
    });
  }

  const facts = (items) => '<dl class="admin-facts">' + items.map(([label, value]) =>
    '<div><dt>' + escape(label) + '</dt><dd><bdi>' + escape(value) + '</bdi></dd></div>').join('') + '</dl>';
  let activeDetail;
  let detailTrigger;

  function describeRecord(kind, entry) {
    if (kind === 'tests') return [['Test reference', entry.id], ['Test name', entry.lab.name], ['Priority', entry.priority], ['Assigned team', entry.team],
      ['Order date', displayDate(entry.date)], ['Workflow stage', entry.status], ['Related appointment', entry.appointment.id]];
    if (kind === 'collections') return [['Request', entry.id], ['Demo patient', patientName(entry.appointment)], ['Area / City', entry.area], ['Requested date', displayDate(entry.appointment.date)],
      ['Preferred time', entry.appointment.time], ['Assigned collector', entry.collector], ['Status', entry.status]];
    return configuration(kind).columns.map(field => [field.title, human(field.value(entry), field.type)]);
  }

  function recordDetail(kind, id, trigger) {
    const entries = data[kind];
    const entry = entries?.find(item => item.id === id);
    if (!entry) return;
    activeDetail = { kind, entry };
    if (!detailDialog.open) detailTrigger = trigger;
    const title = configuration(kind)?.singular || (kind === 'tests' ? 'Test order' : 'Collection request');
    find('#admin-detail-title').textContent = title + ' ' + id;
    let extra = '';
    if (kind === 'patients') {
      const list = appointmentsByPatient.get(id);
      extra = '<h3>Appointment History</h3><ul class="admin-detail-history">' + list.slice(0, 6).map(appt =>
        '<li><span><strong>' + escape(orderName(appt)) + '</strong><br><bdi>' + displayDate(appt.date) + '</bdi></span>' +
        optionButton('View ' + appt.id, 'data-admin-open="appointments:' + appt.id + '"') + '</li>').join('') + '</ul>' +
        (list.length > 6 ? optionButton('View all appointments', 'data-admin-related-patient="' + id + '"') : '') +
        (!list.length ? empty('No demo appointments for this profile.') : '');
    }
    if (kind === 'packages') {
      extra = '<h3>Included Tests</h3><ul class="admin-detail-tests">' +
        entry.included.map(id => '<li>' + escape(itemById.get(id).name) + '</li>').join('') + '</ul>';
    }
    const statuses = configuration(kind)?.states || (kind === 'tests' ? stages : collectionStates);
    const editablePackage = kind === 'packages'
      ? '<label class="form-field"><span>Package name</span><input class="form-control" data-admin-package-name maxlength="80" value="' + escape(entry.name) + '" required></label>' +
        '<label class="form-field"><span>Illustrative price (INR)</span><input class="form-control" type="number" data-admin-package-price min="0" max="1000000" step="1" value="' + entry.price + '" required></label>' : '';
    find('[data-admin-detail-body]').innerHTML = facts(describeRecord(kind, entry)) + extra +
      '<form class="admin-detail-form" data-admin-detail-form method="post" novalidate><h3>Edit Demo Record</h3>' + editablePackage +
      '<label class="form-field"><span>' + (kind === 'tests' ? 'Workflow stage' : 'Status') + '</span><select class="form-control" data-admin-detail-status>' + options(statuses, entry.status) +
      '</select></label><p class="form-error" role="alert" data-admin-detail-error></p><button class="btn btn-primary" type="submit">Save Demo Changes</button></form>';
    if (!detailDialog.open) detailDialog.showModal();
    find('[data-admin-dialog-close]', detailDialog).focus();
  }

  function saveRecord(event, form) {
    event.preventDefault();
    if (!activeDetail) return;
    const { kind, entry } = activeDetail;
    const status = find('[data-admin-detail-status]', form).value;
    if (kind === 'packages') {
      const name = find('[data-admin-package-name]', form);
      const price = find('[data-admin-package-price]', form);
      if (!name.value.trim() || !price.validity.valid || !Number.isInteger(price.valueAsNumber)) {
        find('[data-admin-detail-error]', form).textContent = 'Enter a package name and a whole price from ₹0 to ₹10,00,000.';
        (!name.value.trim() ? name : price).focus();
        return;
      }
      entry.name = name.value.trim();
      entry.price = price.valueAsNumber;
    }
    entry.status = status;
    if (kind === 'tests') {
      const report = reportByTest.get(entry.id);
      report.status = ({ Requested: 'Pending', 'Sample Collected': 'Pending', Processing: 'Processing', 'Quality Review': 'Under Review', Completed: 'Ready' })[status];
      report.completed = report.status === 'Ready' ? report.completed || now : '';
    }
    if (kind === 'reports') {
      entry.completed = status === 'Ready' ? entry.completed || now : '';
      entry.test.status = ({ Pending: 'Sample Collected', Processing: 'Processing', 'Under Review': 'Quality Review', Ready: 'Completed' })[status];
    }
    if (kind === 'collections') entry.appointment.status = ({ Requested: 'Pending', Assigned: 'Confirmed', Collected: 'Completed', Cancelled: 'Cancelled' })[status];
    if (kind === 'appointments') {
      const collection = collectionByAppointment.get(entry.id);
      if (collection) collection.status = ({ Pending: 'Requested', Confirmed: 'Assigned', 'In Progress': 'Assigned', Completed: 'Collected', Cancelled: 'Cancelled' })[status];
    }
    const category = ({ appointments: 'Appointments', patients: 'Patients', tests: 'Workflow', packages: 'Packages', collections: 'Collection', reports: 'Reports' })[kind];
    addActivity(category, category + ' update', entry.id + ' was updated to ' + status + ' in this demo.');
    detailDialog.close();
    refreshView();
    renderNotificationMenus();
    toast('Demo changes saved for this session.');
  }

  function recentAppointments() {
    const entries = data.appointments.filter(entry => entry.date <= now).slice(0, 4);
    find('[data-admin-recent-appointments]').innerHTML = '<ul class="admin-recent-list">' + entries.map(entry =>
      '<li><div><strong>' + escape(patientName(entry)) + '</strong><span>' + escape(orderName(entry)) + '</span></div>' +
      optionButton(entry.id, 'data-admin-open="appointments:' + entry.id + '" aria-label="Details for ' + entry.id + '"') + badge(entry.status) + '</li>').join('') + '</ul>';
  }


  const chartDefinitions = [
    { id: 'appointments', title: 'Appointment Trends', subtitle: 'Booking volume over time', type: 'line', group: 'appointments' },
    { id: 'categories', title: 'Tests by Category', subtitle: 'Share of requested diagnostic orders', type: 'doughnut' },
    { id: 'revenue', title: 'Revenue Performance', subtitle: 'Completed appointment receipts in INR', type: 'bar', range: true, currency: true },
    { id: 'reports', title: 'Report Processing Status', subtitle: 'Weekly collection cohorts by current status', type: 'bar', stacked: true },
    { id: 'collection', title: 'Home Collection Activity', subtitle: 'Requests compared with completed visits', type: 'line', range: true },
    { id: 'patients', title: 'Patient Engagement', subtitle: 'Illustrative activity in the selected period', type: 'bar', horizontal: true }
  ];
  const chartPanel = document.createElement('div');
  chartPanel.className = 'admin-chart-grid';
  const chartCards = new Map();
  const chartStates = new Map();
  let granularity = 'weekly';

  function buildCharts() {
    for (const chart of chartDefinitions) {
      const section = document.createElement('section');
      section.className = 'admin-surface admin-chart-card admin-chart-' + chart.id;
      const label = 'admin-chart-' + chart.id + '-title';
      section.setAttribute('aria-labelledby', label);
      const selector = chart.group
        ? '<label class="form-field"><span>Group by</span><select class="form-control" data-admin-granularity>' +
          options([['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']], granularity) + '</select></label>'
        : chart.range ? '<label class="form-field"><span>Chart date range</span><select class="form-control" data-admin-chart-range="' + chart.id + '">' +
          options([['', 'Use dashboard range'], ...rangeChoices]) + '</select></label>' : '';
      section.innerHTML = '<div class="admin-chart-header"><div><h3 id="' + label + '">' + chart.title + '</h3><p>' + chart.subtitle + '</p></div>' + selector + '</div>' +
        '<div class="admin-chart-stage"><canvas role="img" aria-labelledby="' + label + '" aria-describedby="' + label + '-summary"></canvas>' +
        (chart.type === 'doughnut' ? '<div class="admin-chart-center" aria-hidden="true"><strong>0</strong><span>Orders</span></div>' : '') +
        '<p class="admin-chart-empty" data-admin-chart-empty hidden></p></div><div class="admin-chart-legend" aria-label="Toggle chart series"></div>' +
        '<p class="visually-hidden" id="' + label + '-summary" data-admin-chart-summary></p>' +
        '<details class="admin-chart-table"><summary>View chart data</summary><div class="admin-table-wrap" tabindex="0" role="region" aria-label="' + chart.title + ' values"></div>' +
        optionButton('Export Chart CSV', 'data-admin-chart-export="' + chart.id + '"') + '</details>';
      chartCards.set(chart.id, section);
      chartStates.set(chart.id, { hidden: new Set(), days: 0 });
      chartPanel.append(section);
    }
    find('[data-admin-chart-mount="overview"]').append(chartPanel);
  }

  function chartPeriods(days, mode, endOffset = 0) {
    const [first, last] = period(days, endOffset);
    const groups = [];
    let next = fromKey(first);
    while (dateKey(next) <= last) {
      const from = dateKey(next);
      const after = mode === 'monthly' ? new Date(next.getFullYear(), next.getMonth() + 1, 1, 12) : shiftDate(next, mode === 'daily' ? 1 : 7);
      const to = [dateKey(shiftDate(after, -1)), last].sort()[0];
      const label = mode === 'monthly' ? monthFormat.format(next) : dayFormat.format(next);
      groups.push({ from, to, label });
      next = after;
    }
    return groups;
  }

  const inBuckets = (records, buckets, measure = entries => entries.length) =>
    buckets.map(bucket => measure(group(records, bucket.from, bucket.to)));

  function reportDateEntries() {
    return data.reports.map(report => ({ date: report.test.date, status: report.status }));
  }

  function chartData(id, days) {
    const [start, end] = period(days);
    const appointment = group(data.appointments, start, end);
    const weekly = chartPeriods(days, 'weekly');
    if (id === 'appointments') {
      const buckets = chartPeriods(days, granularity);
      return { labels: buckets.map(bucket => bucket.label), series: [['Appointments', inBuckets(appointment, buckets)]] };
    }
    if (id === 'categories') {
      const tests = group(data.tests, start, end);
      return { labels: categories, series: [['Orders', categories.map(category => tests.filter(test => test.lab.category === category).length)]] };
    }
    if (id === 'revenue') {
      const buckets = chartPeriods(days, 'monthly');
      const previous = buckets.map(bucket => ({
        from: dateKey(shiftDate(fromKey(bucket.from), -days)), to: dateKey(shiftDate(fromKey(bucket.to), -days))
      }));
      return { labels: buckets.map(bucket => bucket.label), series: [
        ['Revenue', inBuckets(appointment, buckets, receipts)],
        ['Previous period', inBuckets(data.appointments, previous, receipts)]
      ] };
    }
    if (id === 'reports') {
      const records = reportDateEntries();
      return { labels: weekly.map(bucket => bucket.label), series: reportStates.map(status =>
        [status === 'Ready' ? 'Completed' : status === 'Processing' ? 'In Progress' : status, inBuckets(records.filter(report => report.status === status), weekly)]) };
    }
    if (id === 'collection') {
      const rows = appointment.filter(entry => entry.type === 'Home collection');
      return { labels: weekly.map(bucket => bucket.label), series: [['Requests', inBuckets(rows, weekly)], ['Completed', inBuckets(rows.filter(row => row.status === 'Completed'), weekly)]] };
    }
    const visits = appointment.filter(entry => entry.status !== 'Cancelled');
    const people = [...new Set(visits.map(entry => entry.patient))];
    const existing = people.filter(id => appointmentsByPatient.get(id).some(entry => entry.date < start && entry.status !== 'Cancelled')).length;
    const portal = group(data.portal, start, end);
    return {
      labels: ['New Patients', 'Returning Patients', 'Portal Logins', 'Report Downloads', 'Appointment Requests'],
      series: [['Events', [people.length - existing, existing, portal.reduce((sum, entry) => sum + entry.logins, 0),
        portal.reduce((sum, entry) => sum + entry.downloads, 0), appointment.length]]]
    };
  }

  function palette() {
    const css = getComputedStyle(shell);
    const read = (key) => css.getPropertyValue(key).trim();
    return {
      colors: ['--admin-chart-teal', '--admin-chart-blue', '--admin-chart-violet', '--admin-chart-gold', '--admin-chart-rose', '--admin-chart-slate'].map(read),
      grid: read('--admin-chart-grid'), text: read('--color-muted'), heading: read('--color-heading'), surface: read('--color-surface')
    };
  }

  function chartOptions(definition, theme) {
    const rtl = root.dir === 'rtl';
    const options = {
      responsive: true, maintainAspectRatio: false, animation: false, locale: 'en-IN',
      indexAxis: definition.horizontal ? 'y' : 'x',
      plugins: {
        legend: { display: false },
        tooltip: {
          rtl, textDirection: rtl ? 'rtl' : 'ltr', backgroundColor: theme.heading, titleColor: theme.surface, bodyColor: theme.surface,
          titleFont: { size: 14 }, bodyFont: { size: 14 },
          callbacks: {
            label: (context) => {
              const value = definition.horizontal ? context.parsed.x : definition.type === 'doughnut' ? context.parsed : context.parsed.y;
              const label = definition.type === 'doughnut' ? context.label : context.dataset.label;
              const display = definition.currency ? money.format(value) : integer.format(value);
              if (definition.type !== 'doughnut') return label + ': ' + display;
              const total = context.dataset.data.reduce((sum, item, index) => sum + (context.chart.getDataVisibility(index) ? item : 0), 0);
              return label + ': ' + display + (total ? ' (' + Math.round(value * 100 / total) + '%)' : '');
            }
          }
        }
      }
    };
    if (definition.type === 'doughnut') return { ...options, cutout: '69%', spacing: 2 };
    const tick = { color: theme.text, font: { size: 14, family: 'Inter, system-ui, sans-serif' }, maxRotation: 0 };
    const compactNumber = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1,
      ...(definition.currency ? { style: 'currency', currency: 'INR' } : {}) });
    const scale = (category) => ({
      stacked: !!definition.stacked,
      border: { display: false },
      grid: { display: prefs.grid && !category, color: theme.grid, drawTicks: false },
      ticks: category ? { ...tick, autoSkip: !definition.horizontal, maxTicksLimit: 8 }
        : { ...tick, maxTicksLimit: 6, precision: 0, callback: value => compactNumber.format(value) },
      ...(!category ? { beginAtZero: true } : {})
    });
    return { ...options, scales: {
      x: { ...scale(!definition.horizontal), reverse: rtl },
      y: {
        ...scale(!!definition.horizontal), position: rtl ? 'right' : 'left',
        ...(definition.horizontal ? { ticks: {
          ...scale(true).ticks,
          callback(value) {
            const label = this.getLabelForValue(value);
            return this.chart.width < 340 && label.length > 13 ? label.split(' ') : label;
          }
        } } : {})
      }
    } };
  }

  function renderChart(definition, theme) {
    const card = chartCards.get(definition.id);
    const state = chartStates.get(definition.id);
    const span = state.days || range;
    const spec = chartData(definition.id, span);
    state.spec = spec;
    const colorFor = (index) => theme.colors[index % theme.colors.length];
    const isDonut = definition.type === 'doughnut';
    const dataSets = spec.series.map(([label, values], index) => {
      const color = colorFor(index);
      if (isDonut) return { label, data: values, backgroundColor: theme.colors, borderColor: theme.surface, borderWidth: 1 };
      if (definition.type === 'line') return {
        label, data: values, borderColor: color, backgroundColor: color + (index ? '25' : '31'),
        fill: 'origin', tension: .34, borderWidth: 2.5, pointRadius: values.length > 14 ? 0 : 2.5, pointHoverRadius: 5
      };
      return { label, data: values, borderRadius: 5, backgroundColor: definition.horizontal ? values.map((_, i) => colorFor(i)) : color, maxBarThickness: definition.horizontal ? 25 : 45 };
    });
    const legend = isDonut ? spec.labels : spec.series.map(([name]) => name);
    const legendHost = find('.admin-chart-legend', card);
    const counts = spec.series[0][1];
    const total = counts.reduce((sum, value) => sum + value, 0);
    if (!legendHost.children.length) legendHost.innerHTML = legend.map((label, index) =>
      '<button type="button" data-admin-legend="' + definition.id + ':' + index + '"><span aria-hidden="true"></span>' + escape(label) +
      (isDonut ? ' <bdi></bdi>' : '') + '</button>').join('');
    for (const [index, button] of [...legendHost.children].entries()) {
      button.setAttribute('aria-pressed', String(!state.hidden.has(index)));
      button.firstElementChild.style.setProperty('--admin-swatch', colorFor(index));
      if (isDonut) find('bdi', button).textContent = total ? Math.round(counts[index] * 100 / total) + '%' : '0%';
    }
    const center = find('.admin-chart-center strong', card);
    if (center) center.textContent = integer.format(counts.reduce((sum, value, i) => sum + (state.hidden.has(i) ? 0 : value), 0));
    const hint = find('[data-admin-chart-empty]', card);
    const canvas = find('canvas', card);
    const hasValues = spec.series.some(([, values], index) => values.some((value, i) => value > 0 && !state.hidden.has(isDonut ? i : index)));
    hint.hidden = !!window.Chart && hasValues;
    hint.textContent = window.Chart ? 'No visible data for this selection.' : 'Use View chart data to read the values.';
    canvas.hidden = !hint.hidden;
    if (center) center.parentElement.hidden = !hint.hidden;
    if (window.Chart && hasValues) {
      const options = chartOptions(definition, theme);
      if (!state.chart) {
        state.chart = new window.Chart(canvas, { type: definition.type, options, data: { labels: spec.labels, datasets: dataSets } });
      } else {
        state.chart.data.labels = spec.labels;
        state.chart.data.datasets = dataSets;
        state.chart.options = options;
      }
      for (const [i] of legend.entries()) {
        if (isDonut) {
          if (state.chart.getDataVisibility(i) === state.hidden.has(i)) state.chart.toggleDataVisibility(i);
        } else state.chart.setDatasetVisibility(i, !state.hidden.has(i));
      }
      state.chart.resize();
      state.chart.update('none');
    }
    find('[data-admin-chart-summary]', card).textContent = 'Synthetic data from the last ' + span + ' days. Expand View chart data for values.';
    const format = definition.currency ? value => money.format(value) : value => integer.format(value);
    const visibility = isDonut ? spec.series : spec.series.filter((_, i) => !state.hidden.has(i));
    const rows = spec.labels.map((label, index) => [label, ...visibility.map(([, values]) => values[index])])
      .filter((_, i) => !isDonut || !state.hidden.has(i));
    state.exportValues = { headers: [isDonut ? 'Category' : definition.horizontal ? 'Activity' : 'Period', ...visibility.map(([label]) => label)], rows };
    const table = find('.admin-chart-table .admin-table-wrap', card);
    table.innerHTML = visibility.length && rows.length ? '<table class="admin-table admin-chart-values"><thead><tr>' +
      state.exportValues.headers.map(label => '<th scope="col">' + escape(label) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(([label, ...values]) => '<tr><th scope="row">' + escape(label) + '</th>' + values.map(value => '<td><bdi>' + format(value) + '</bdi></td>').join('') + '</tr>').join('') +
      '</tbody></table>' : empty('Enable a series to see its values.');
    find('[data-admin-chart-export]', card).disabled = !visibility.length || !rows.length;
  }

  function renderCharts() {
    const revenue = chartCards.get('revenue');
    const themed = palette();
    if (currentView === 'revenue') {
      const mount = find('[data-admin-chart-mount="revenue"]');
      if (revenue.parentElement !== mount) mount.append(revenue);
      renderChart(chartDefinitions[2], themed);
      return;
    }
    if (revenue.parentElement !== chartPanel) chartPanel.insertBefore(revenue, chartCards.get('reports'));
    const mount = find('[data-admin-chart-mount="' + currentView + '"]');
    if (chartPanel.parentElement !== mount) mount.append(chartPanel);
    for (const definition of chartDefinitions) renderChart(definition, themed);
  }

  const metricLabels = [
    ['Total Appointments', 'f274'], ['Active Patients', 'f0c0'], ['Tests Processed', 'f492'],
    ['Pending Reports', 'f15c'], ['Home Collections', 'f015'], ['Revenue Overview', 'f201']
  ];
  function measure(first, last) {
    const appts = group(data.appointments, first, last);
    const active = new Set(appts.filter(a => a.status !== 'Cancelled' && patientById.get(a.patient).status === 'Active').map(a => a.patient));
    const orders = group(data.tests, first, last);
    const pending = orders.filter(test => reportByTest.get(test.id).status !== 'Ready').length;
    return [appts.length, active.size, orders.filter(test => test.status === 'Completed').length, pending,
      appts.filter(a => a.type === 'Home collection' && a.status === 'Completed').length, receipts(appts)];
  }

  function renderMetrics() {
    const current = measure(...period(range));
    const previous = measure(...period(range, range));
    const frequency = chartPeriods(range, range > 30 ? 'weekly' : 'daily').slice(-12);
    const history = frequency.map(bucket => measure(bucket.from, bucket.to));
    find('[data-admin-kpis]').innerHTML = metricLabels.map(([label, glyph], index) => {
      const delta = previous[index] ? Math.round((current[index] - previous[index]) * 100 / previous[index]) : null;
      const trend = delta === null ? 'No baseline' : (delta > 0 ? '+' : '') + delta + '%';
      const values = history.map(bucket => bucket[index]);
      const max = Math.max(1, ...values);
      const format = index === 5 ? money : integer;
      return '<article class="admin-surface admin-kpi"><div class="admin-kpi-heading"><span>' + icon(glyph) + '</span><h3>' + label +
        '</h3></div><strong class="admin-kpi-value"><bdi>' + format.format(current[index]) + '</bdi></strong><div class="admin-kpi-foot">' +
        '<div><span class="admin-trend' + (delta > 0 && index !== 3 || delta < 0 && index === 3 ? ' admin-trend-up' : '') + '"><bdi>' + trend +
        '</bdi></span> <span>vs previous ' + range + ' days</span></div><div class="admin-spark" aria-hidden="true">' +
        values.map(value => '<span style="--admin-spark-height:' + (12 + 88 * value / max) + '%"></span>').join('') + '</div></div></article>';
    }).join('');
    return current;
  }


  const mobileChat = matchMedia('(max-width: 44.999rem)');
  let activeChat = data.conversations[0];
  let chatOpened = false;
  const chatLayout = find('[data-admin-chat]');
  const chatEntries = find('[data-admin-conversations]');
  const chatLog = find('[data-admin-chat-log]');
  const chatMessage = find('[data-admin-message]');
  const chatStatus = find('[data-admin-chat-status]');
  const chatForm = find('[data-admin-chat-compose]');
  const chatInputAction = find('[type="submit"]', chatForm);
  const attachmentButton = find('[data-admin-chat-attachment]');
  const drafts = new Map();

  function avatarFor(contact) {
    const initials = contact.name.split(' ').slice(1, 3).map(word => word[0]).join('');
    return '<span class="admin-avatar" aria-hidden="true">' + escape(initials) + '</span>';
  }

  function latestMessage(contact) { return contact.messages.at(-1); }
  function markActiveConversation() { activeChat.unread = 0; }

  function conversationDetails(contact) {
    return '<div class="admin-chat-identity">' + avatarFor(contact) + '<div><h3>' + escape(contact.name) + '</h3><p>' + escape(contact.role) + '</p></div></div>' +
      facts([['Demo contact reference', contact.id], ['Category', contact.category], ['Shared files', 'Sample note placeholder'], ['Related appointment', 'Demo reference only']]);
  }

  function renderChat() {
    chatLayout.toggleAttribute('data-chat-open', chatOpened);
    const query = find('[data-admin-chat-search]').value;
    const filter = find('[data-admin-chat-filter]').value;
    const visible = data.conversations.filter(contact => matches([contact.name, contact.category, contact.id].join(' '), query) &&
      (!filter || (filter === 'unread' ? contact.unread : filter === contact.category)));
    visible.sort((a, b) => latestMessage(b).time - latestMessage(a).time);
    chatEntries.innerHTML = visible.map(contact => {
      const latest = latestMessage(contact);
      return '<button class="admin-conversation" type="button" data-admin-chat-select="' + contact.id + '" aria-pressed="' + (contact.id === activeChat.id) +
        '">' + avatarFor(contact) + '<span><strong>' + escape(contact.name) + '</strong><span>' + escape(latest.text || 'Sample note attached') +
        '</span><small>' + escape(timeAgo(latest.time)) + '</small></span>' + (contact.unread ? '<span class="admin-unread">' +
        '<span class="visually-hidden">Unread </span>' + contact.unread + '</span>' : '') + '</button>';
    }).join('') || empty('No conversations match these filters.');
    find('[data-admin-chat-person]').innerHTML = '<div class="admin-chat-identity">' + avatarFor(activeChat) +
      '<div><h3 tabindex="-1">' + escape(activeChat.name) + '</h3><p>' + (activeChat.online ? 'Demo online' : 'Demo offline') + '</p></div></div>';
    find('[data-admin-chat-info]').innerHTML = '<h3>Conversation Details</h3>' + conversationDetails(activeChat);
    if (chatLog.dataset.thread !== activeChat.id) {
      chatLog.replaceChildren();
      chatLog.dataset.thread = activeChat.id;
    }
    const appended = activeChat.messages.slice(chatLog.childElementCount);
    for (const message of appended) {
      const entry = document.createElement('div');
      entry.className = 'admin-message' + (message.from === 'admin' ? ' admin-message-sent' : '');
      entry.innerHTML = '<b class="visually-hidden">' + (message.from === 'admin' ? 'You' : 'Demo contact') + '</b>' +
        (message.text ? '<p dir="auto">' + escape(message.text) + '</p>' : '') +
        (message.attachment ? '<p class="admin-message-file">' + icon('f0c6') + ' Sample note (demo)</p>' : '') +
        '<time datetime="' + new Date(message.time).toISOString() + '"><bdi>' + clockFormat.format(message.time) + '</bdi></time>';
      chatLog.append(entry);
    }
    if (appended.length) chatLog.scrollTop = chatLog.scrollHeight;
    chatStatus.textContent = activeChat.typing ? 'Demo contact is typing…' : '';
    attachmentButton.setAttribute('aria-pressed', String(activeChat.attachment));
    find('[data-admin-attachment-label]').hidden = !activeChat.attachment;
    chatInputAction.disabled = false;
  }

  function switchChat(id) {
    drafts.set(activeChat.id, chatMessage.value);
    activeChat = data.conversations.find(contact => contact.id === id) || activeChat;
    chatOpened = true;
    markActiveConversation();
    chatMessage.value = drafts.get(activeChat.id) || '';
    renderChat();
    renderNotificationMenus();
    const heading = find('[data-admin-chat-person] h3');
    if (mobileChat.matches) heading.focus();
    else chatEntries.querySelector('[data-admin-chat-select="' + id + '"]')?.focus();
  }

  chatForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = chatMessage.value.trim();
    if (!text && !activeChat.attachment) {
      chatStatus.textContent = 'Write a sample message or attach the demo note.';
      chatMessage.focus();
      return;
    }
    const contact = activeChat;
    contact.messages.push({ from: 'admin', text, attachment: contact.attachment, time: Date.now() });
    contact.attachment = false;
    chatMessage.value = '';
    drafts.delete(contact.id);
    addActivity('Chat', 'Demo message added', 'A local sample message was added to ' + contact.name + '.', false);
    if (!contact.typing) {
      contact.typing = true;
      setTimeout(() => {
        contact.typing = false;
        contact.messages.push({ from: 'contact', text: 'Thanks. This is an automated reply in the demo workspace.', time: Date.now() });
        const active = currentView === 'chat' && contact === activeChat && (!mobileChat.matches || chatOpened);
        if (!active) contact.unread++;
        addActivity('Chat', 'Sample chat reply', contact.name + ' replied in the local demo.', !active);
        if (currentView === 'chat') renderChat();
        renderNotificationMenus();
      }, 950);
    }
    renderChat();
    chatMessage.focus();
  });

  const allowedNotice = (notice) => {
    const key = ({ Appointments: 'appointments', Reports: 'reports', Chat: 'chat' })[notice.category];
    return !key || prefs[key];
  };
  function noticeMarkup(entries) {
    return entries.map(notice => '<div class="admin-notice' + (notice.read ? '' : ' admin-notice-unread') + '">' +
      '<span class="admin-event-icon">' + icon(topics[notice.category][0]) + '</span><div><strong>' + escape(notice.title) + '</strong><p>' +
      escape(notice.text) + '</p><span><bdi>' + escape(timeAgo(notice.time)) + '</bdi> · ' + escape(notice.category) + '</span></div>' +
      (!notice.read ? '<button class="admin-text-button" type="button" data-admin-read="' + notice.id + '" aria-label="Mark ' + escape(notice.title) + ' as read">Mark as read</button>' : '') +
      '</div>').join('') || empty('No notifications to show.');
  }
  function timelineMarkup(entries) {
    return '<ol class="admin-timeline" role="list">' + entries.map(item => '<li>' +
      '<span class="admin-event-icon">' + icon(topics[item.category][0]) + '</span><div><strong>' + escape(item.title) + '</strong><p>' +
      escape(item.text) + '</p><span><bdi>' + escape(timeAgo(item.time)) + '</bdi> · ' + escape(item.category) + '</span></div></li>').join('') + '</ol>';
  }
  function renderNotificationMenus() {
    const visible = data.notices.filter(allowedNotice);
    const unread = visible.filter(notice => !notice.read).length;
    const noticeCounter = find('[data-admin-notice-count]');
    noticeCounter.hidden = unread === 0;
    noticeCounter.textContent = unread > 99 ? '99+' : String(unread);
    find('summary', noticesMenu).setAttribute('aria-label', unread ? 'Notifications, ' + unread + ' unread' : 'Notifications');
    const chatCounter = find('[data-admin-chat-count]');
    const chatUnread = data.conversations.reduce((sum, contact) => sum + contact.unread, 0);
    chatCounter.hidden = chatUnread === 0;
    chatCounter.textContent = String(chatUnread);
    chatCounter.parentElement.setAttribute('aria-label', chatUnread ? 'Messages and chats, ' + chatUnread + ' unread' : 'Messages and chats');
    find('[data-admin-notice-preview]').innerHTML = noticeMarkup(visible.slice(0, 4));
    all('[data-admin-read-all]').forEach(button => { button.disabled = unread === 0; });
    if (currentView === 'notifications') {
      const state = find('[data-admin-notice-filter]').value;
      const category = find('[data-admin-notice-type]').value;
      const results = visible.filter(notice => (!state || notice.read === (state === 'read')) && (!category || category === notice.category));
      find('[data-admin-notices]').innerHTML = noticeMarkup(results);
      find('[data-admin-timeline]').innerHTML = timelineMarkup(data.activity.slice(0, 20));
    }
  }

  function searchResults() {
    const term = searchInput.value.trim();
    const pages = [...titles].filter(([, title]) => matches(title, term));
    const records = [];
    if (term) {
      for (const [kind, config] of Object.entries(dataTable)) {
        records.push(...config.records.filter(row => matches([row.id, ...config.columns.slice(0, 3).map(field => field.value(row))].join(' '), term))
          .slice(0, 4).map(row => [kind, row.id, config.singular + ' ' + row.id]));
      }
      records.push(...data.tests.filter(row => matches([row.id, row.lab.name].join(' '), term)).slice(0, 3)
        .map(row => ['tests', row.id, row.id + ' · ' + row.lab.name]));
      records.push(...data.collections.filter(row => matches([row.id, row.area, patientName(row.appointment)].join(' '), term)).slice(0, 3)
        .map(row => ['collections', row.id, row.id + ' · ' + row.area]));
      records.push(...data.conversations.filter(row => matches([row.name, row.id].join(' '), term)).slice(0, 3)
        .map(row => ['chat', row.id, row.name]));
    }
    find('[data-admin-global-results]').innerHTML =
      (pages.length ? '<h3>Views</h3><ul>' + pages.map(([key, title]) => '<li><a href="#' + key + '" data-admin-route="' + key + '">' + escape(title) + '</a></li>').join('') + '</ul>' : '') +
      (records.length ? '<h3>Demo Records</h3><ul>' + records.map(([kind, id, title]) =>
        '<li><button type="button" data-admin-search-record="' + kind + ':' + id + '">' + escape(title) + '</button></li>').join('') + '</ul>' : '') ||
      empty('No demo records or modules match this search.');
  }

  function openSearch() {
    panelLinks.forEach(menu => { menu.open = false; });
    if (!searchDialog.open) {
      searchDialog.showModal();
      searchResults();
    }
    searchInput.focus();
  }
  searchInput.addEventListener('input', searchResults);

  function syncAppearance() {
    find('#admin-theme').value = root.dataset.theme === 'dark' ? 'dark' : 'light';
    find('#admin-direction').value = root.dir === 'rtl' ? 'rtl' : 'ltr';
  }

  function syncSettings() {
    syncAppearance();
    find('#admin-default-range').value = String(prefs.range);
    find('#admin-show-grid').checked = prefs.grid;
    find('#admin-default-collapse').checked = prefs.collapsed;
    find('#admin-notify-appointments').checked = prefs.appointments;
    find('#admin-notify-reports').checked = prefs.reports;
    find('#admin-notify-chat').checked = prefs.chat;
  }

  function saveSettings(event) {
    event.preventDefault();
    const theme = find('#admin-theme').value;
    const direction = find('#admin-direction').value;
    const collapsedDefault = find('#admin-default-collapse').checked;
    if (collapsedDefault !== prefs.collapsed) {
      collapsed = collapsedDefault;
      syncSidebar();
    }
    prefs = {
      range: Number(find('#admin-default-range').value), grid: find('#admin-show-grid').checked,
      collapsed: collapsedDefault, appointments: find('#admin-notify-appointments').checked,
      reports: find('#admin-notify-reports').checked, chat: find('#admin-notify-chat').checked
    };
    range = prefs.range;
    syncRanges();
    try { localStorage.setItem('vitala-admin-display', JSON.stringify(prefs)); } catch { /* Session preferences still apply. */ }
    if (theme !== root.dataset.theme) find('[data-theme-toggle]')?.click();
    if (direction !== root.dir) find('[data-direction-toggle]')?.click();
    renderNotificationMenus();
    find('[data-admin-settings-status]').textContent = 'Preferences applied.';
  }

  function syncRanges() {
    for (const select of all('[data-admin-range]')) select.value = String(range);
  }

  function refreshView() {
    if (dataTable[currentView]) renderTable(currentView);
    if (currentView === 'overview') {
      renderMetrics();
      recentAppointments();
      find('[data-admin-activity-preview]').innerHTML = timelineMarkup(data.activity.slice(0, 4));
    }
    if (['overview', 'analytics', 'revenue'].includes(currentView)) renderCharts();
    if (currentView === 'revenue') {
      const entries = group(data.appointments, ...period(range));
      const paid = entries.filter(entry => entry.status === 'Completed');
      summaryCards([['Revenue in range', money.format(receipts(entries))], ['Completed appointments', integer.format(paid.length)],
        ['Average completed appointment', money.format(paid.length ? receipts(paid) / paid.length : 0)]], find('[data-admin-revenue-summary]'));
    }
    if (currentView === 'packages') summaryCards([
      ['Active packages', integer.format(data.packages.filter(entry => entry.status === 'Active').length)],
      ['Package bookings in range', integer.format(group(data.appointments, ...period(range)).filter(entry => entry.item.startsWith('PK-') && entry.status !== 'Cancelled').length)],
      ['Completed package receipts', money.format(receipts(group(data.appointments, ...period(range)).filter(entry => entry.item.startsWith('PK-'))))]
    ], find('[data-admin-package-summary]'));
    if (currentView === 'tests') renderWorkflow();
    if (currentView === 'collections') renderCollections();
    if (currentView === 'chat') renderChat();
    if (currentView === 'settings') syncSettings();
    if (currentView === 'profile') find('[data-admin-profile-name]').value = operator;
    renderNotificationMenus();
  }

  shell.addEventListener('click', event => {
    const control = event.target.closest('button, a');
    if (!control || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const { adminRoute, adminOpen, adminSearchRecord, adminLegend, adminChartExport, adminRead, adminChatSelect, adminEmoji, adminRelatedPatient } = control.dataset;
    if (adminRoute) {
      event.preventDefault();
      if (searchDialog.open) searchDialog.close();
      navigate(adminRoute);
    }
    if (adminOpen) recordDetail(...adminOpen.split(':'), control);
    if (adminRelatedPatient) {
      detailDialog.close();
      find('[data-admin-query]', tableState.appointments.host).value = adminRelatedPatient;
      find('[data-admin-status]', tableState.appointments.host).value = '';
      find('[data-admin-date]', tableState.appointments.host).value = '';
      tableState.appointments.page = 0;
      navigate('appointments');
    }
    if (adminSearchRecord) {
      const [kind, id] = adminSearchRecord.split(':');
      searchDialog.close();
      navigate(kind);
      if (kind === 'chat') switchChat(id);
      else recordDetail(kind, id, find('h2', views.get(kind)));
    }
    if (control.hasAttribute('data-admin-search-open')) openSearch();
    if (control.hasAttribute('data-admin-dialog-close')) control.closest('dialog').close();
    if (control.hasAttribute('data-admin-export-overview')) {
      const values = measure(...period(range));
      const prior = measure(...period(range, range));
      csv('vitala-demo-overview', ['Metric', 'Last ' + range + ' days', 'Previous ' + range + ' days', 'Unit'],
        metricLabels.map(([label], i) => [label, values[i], prior[i], i === 5 ? 'INR' : 'Count']));
    }
    if (adminLegend) {
      const [id, key] = adminLegend.split(':');
      const item = chartStates.get(id);
      const index = Number(key);
      if (item.hidden.has(index)) item.hidden.delete(index);
      else item.hidden.add(index);
      renderChart(chartDefinitions.find(chart => chart.id === id), palette());
    }
    if (adminChartExport) {
      const values = chartStates.get(adminChartExport).exportValues;
      csv('vitala-demo-' + adminChartExport + '-chart', values.headers, values.rows);
    }
    if (adminRead || control.hasAttribute('data-admin-read-all')) {
      const within = control.closest('details, section');
      for (const notice of data.notices) {
        if (notice.id === Number(adminRead) || (!adminRead && allowedNotice(notice))) notice.read = true;
      }
      renderNotificationMenus();
      if (!control.isConnected || control.disabled) {
        const nextControl = find('[data-admin-read]:not(:disabled), [data-admin-read-all]:not(:disabled)', within);
        if (nextControl) nextControl.focus();
        else {
          const heading = find('h2, h3', within);
          heading.setAttribute('tabindex', '-1');
          heading.focus();
        }
      }
    }
    if (adminChatSelect) switchChat(adminChatSelect);
    if (control.hasAttribute('data-admin-chat-back')) {
      chatOpened = false;
      renderChat();
      find('[data-admin-chat-search]').focus();
    }
    if (control.hasAttribute('data-admin-chat-details')) {
      activeDetail = null;
      detailTrigger = control;
      find('#admin-detail-title').textContent = 'Conversation Details';
      find('[data-admin-detail-body]').innerHTML = conversationDetails(activeChat);
      detailDialog.showModal();
    }
    if (control.hasAttribute('data-admin-chat-attachment')) {
      activeChat.attachment = !activeChat.attachment;
      attachmentButton.setAttribute('aria-pressed', String(activeChat.attachment));
      find('[data-admin-attachment-label]').hidden = !activeChat.attachment;
    }
    if (adminEmoji) {
      const start = chatMessage.selectionStart;
      const end = chatMessage.selectionEnd;
      if (chatMessage.value.length - (end - start) + adminEmoji.length <= chatMessage.maxLength) chatMessage.setRangeText(adminEmoji, start, end, 'end');
      control.closest('details').open = false;
      chatMessage.focus();
    }
  });

  detailDialog.addEventListener('submit', event => {
    if (event.target.matches('[data-admin-detail-form]')) saveRecord(event, event.target);
  });
  detailDialog.addEventListener('close', () => {
    if (detailDialog.open) return;
    activeDetail = null;
    const fallback = find('h2', views.get(currentView));
    (detailTrigger?.isConnected ? detailTrigger : fallback)?.focus({ preventScroll: true });
  });
  for (const menu of panelLinks) menu.addEventListener('toggle', () => {
    if (menu.open) panelLinks.filter(other => other !== menu).forEach(other => { other.open = false; });
  });
  for (const selector of ['[data-admin-notice-filter]', '[data-admin-notice-type]']) find(selector).addEventListener('change', renderNotificationMenus);
  find('[data-admin-chat-search]').addEventListener('input', renderChat);
  find('[data-admin-chat-filter]').addEventListener('change', renderChat);
  shell.addEventListener('change', event => {
    const control = event.target;
    if (control.matches('[data-admin-range]')) {
      range = Number(control.value);
      syncRanges();
      refreshView();
    }
    if (control.matches('[data-admin-granularity]')) {
      granularity = control.value;
      renderChart(chartDefinitions[0], palette());
    }
    if (control.dataset.adminChartRange) {
      const id = control.dataset.adminChartRange;
      chartStates.get(id).days = Number(control.value);
      renderChart(chartDefinitions.find(chart => chart.id === id), palette());
    }
  });
  const settings = find('[data-admin-settings]');
  settings.addEventListener('submit', saveSettings);
  find('[type="submit"]', settings).disabled = false;
  const profile = find('[data-admin-profile]');
  profile.addEventListener('submit', event => {
    event.preventDefault();
    const name = find('[data-admin-profile-name]');
    const status = find('[data-admin-profile-status]');
    if (!name.value.trim()) {
      status.textContent = 'Enter a demo display name.';
      name.focus();
      return;
    }
    operator = name.value.trim();
    for (const label of all('[data-admin-operator]')) label.textContent = operator;
    status.textContent = 'Display name updated for this session.';
  });
  find('[type="submit"]', profile).disabled = false;
  for (const select of all('[data-admin-range], #admin-default-range')) select.innerHTML = options(rangeChoices);
  find('[data-admin-notice-type]').innerHTML = options([['', 'All categories'], ...Object.keys(topics)]);
  for (const [name, config] of Object.entries(dataTable)) setupTable(name, config);
  setupWorkflow();
  setupCollections();
  buildCharts();
  syncRanges();
  const hour = new Date().getHours();
  find('[data-admin-greeting]').textContent = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const clock = find('[data-admin-today]');
  clock.dateTime = now;
  clock.textContent = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(today);
  new MutationObserver(() => {
    syncAppearance();
    if (['overview', 'analytics', 'revenue'].includes(currentView)) renderCharts();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir'] });

  syncSidebar();
  navigate(viewFromUrl(), false, false);
})();


/* Patient portal. Records, profile edits and messages exist only in this page session. */
(function initPatientDashboard() {
  'use strict';

  const shell = document.querySelector('[data-patient]');
  if (!shell) return;

  const root = document.documentElement;
  const find = (selector, parent = shell) => parent.querySelector(selector);
  const all = (selector, parent = shell) => [...parent.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const icon = (glyph, directional = false) =>
    '<span class="patient-icon' + (directional ? ' patient-directional' : '') + '" aria-hidden="true">&#x' + glyph + ';</span>';
  const symbol = (glyph, tone = '') =>
    '<span class="patient-symbol' + (tone ? ' patient-' + tone : '') + '" aria-hidden="true">' + icon(glyph) + '</span>';
  const action = (label, name, key = '', style = 'link', attributes = '') =>
    '<button type="button" class="' + (style === 'link' ? 'patient-link' : 'patient-button patient-' + style) +
    '" data-patient-action="' + name + '" data-key="' + esc(key) + '"' + attributes + '>' + label + '</button>';
  const routeLink = (label, target, style = 'link', key = '') =>
    '<a class="' + (style === 'link' ? 'patient-link' : 'patient-button patient-' + style) + '" href="#' + target +
    '" data-patient-view="' + target + '" data-key="' + esc(key) + '">' + label + '</a>';
  const empty = message => '<p class="patient-empty">' + esc(message) + '</p>';
  const options = entries => entries.map(entry => {
    const [value, title] = Array.isArray(entry) ? entry : [entry, entry];
    return '<option value="' + esc(value) + '">' + esc(title) + '</option>';
  }).join('');
  const matches = (value, query) => value.toLocaleLowerCase('en').includes(query.trim().toLocaleLowerCase('en'));
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
  const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' });
  const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
  const shortMonth = new Intl.DateTimeFormat('en-IN', { month: 'short' });
  const clock = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
  const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 });
  const now = new Date();
  const localDate = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const fromDate = key => new Date(key + 'T12:00:00');
  const today = localDate(now);
  const dayAt = offset => localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12));
  const daysBetween = (first, last) => Math.round((fromDate(last) - fromDate(first)) / 86400000);
  const displayDate = key => key ? dateFormat.format(fromDate(key)) : '—';
  const displayTime = time => clock.format(new Date(today + 'T' + time));
  const timeLabel = date => relative.format(daysBetween(today, date), 'day');
  const sortDate = (a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '');
  const catalogue = window.VitalaDiagnostics;
  const items = new Map(catalogue.items.map(item => [item.id, item]));
  const tests = catalogue.items.filter(item => !item.tests);
  const packages = ['comprehensive-wellness', 'essential-health', 'advanced-heart', 'executive-screening'].map(id => items.get(id));
  const nameOf = id => items.get(id).title;
  const bookingUrl = (primary, extras = []) => {
    const query = new URLSearchParams(catalogue.bookingQuery(items.get(primary)));
    for (const item of extras) query.append('extra', item);
    return 'homecollection.html?' + query.toString();
  };
  const bookingLink = (label, primary, extras) =>
    '<a class="patient-button patient-primary" href="' + esc(bookingUrl(primary, extras)) + '">' + label + '</a>';
  const isUpcoming = entry => entry.date >= today && ['Requested', 'Confirmed', 'Collection Scheduled'].includes(entry.status);
  const canManage = entry => ['Requested', 'Confirmed', 'Collection Scheduled'].includes(entry.status);
  const collectionStages = ['Request Submitted', 'Appointment Confirmed', 'Collection Scheduled', 'Sample Collected', 'Received at Laboratory'];
  const noticeTopics = {
    appointments: ['Appointment reminders', 'f274', 'appointments'],
    reports: ['Report availability', 'f15c', 'reports'],
    collection: ['Home collection updates', 'f015', 'collection'],
    payments: ['Payment information', 'f555', 'payments'],
    chat: ['Support messages', 'f086', 'chat']
  };

  function createDemoData() {
    const profile = {
      id: 'DEMO-PAT-2048', name: 'Alex Morgan', email: 'alex.morgan@example.test', mobile: '+91 00000 00000',
      birth: '1993-04-14', contact: 'Email', address: 'Flat 0, Example House', address2: 'Sample Lane',
      city: 'Demo City', state: 'Sample State', pin: '000000', language: 'English'
    };

    const appointments = [
      ['AP-2041', 'comprehensive-wellness', 3, '09:30', 'Lab visit', 'Confirmed', -1],
      ['AP-2042', 'fbs', 6, '08:30', 'Home collection', 'Requested', 0],
      ['AP-2046', 'kft', -12, '10:30', 'Lab visit', 'Cancelled', -16],
      ['AP-2047', 'electrolyte', -2, '11:00', 'Lab visit', 'Sample Collected', -5]
    ].map(([id, item, offset, time, type, status, requested]) =>
      ({ id, item, date: dayAt(offset), time, type, status, requested: dayAt(requested) }));

    const reports = [];
    const visitOffsets = [-6, -16, -43, -77, -91, -143];
    const reportTestIds = ['cbc', 'lipid', 'thyroid', 'iron', 'hba1c', 'urine-routine',
      'vitamin-d', 'vitamin-b12', 'lft', 'kft', 'fbs', 'electrolyte'];
    visitOffsets.forEach((offset, index) => {
      const home = index === 1 || index === 3;
      const id = 'AP-' + (2051 + index);
      const testIds = reportTestIds.slice(index * 2, index * 2 + 2);
      const date = dayAt(offset);
      appointments.push({
        id, item: testIds[0], tests: testIds, date, time: '09:00',
        type: home ? 'Home collection' : 'Lab visit', status: 'Completed', requested: dayAt(offset - 4)
      });
      testIds.forEach((item, position) => {
        const publishOffset = offset + 1 + position;
        const available = !(index === 1 && position === 1) && !(index === 0 && position === 1);
        reports.push({
          id: 'DEMO-RP-' + (3101 + index * 2 + position), appointment: id, item,
          date, released: available ? dayAt(publishOffset) : '',
          status: available ? 'Available' : index === 0 ? 'Under Review' : 'Processing'
        });
      });
    });
    const collections = [
      { id: 'DEMO-HC-401', appointment: 'AP-2042', stage: 0 },
      { id: 'DEMO-HC-402', appointment: 'AP-2052', stage: 4 },
      { id: 'DEMO-HC-403', appointment: 'AP-2054', stage: 4 }
    ];
    const payments = [
      ['DEMO-INV-601', 'cbc', -5, 'UPI', 'Paid'],
      ['DEMO-INV-602', 'iron', -16, 'Debit card', 'Paid'],
      ['DEMO-INV-603', 'comprehensive-wellness', null, 'Awaiting payment', 'Pending'],
      ['DEMO-INV-604', 'kft', -12, 'UPI', 'Refunded'],
      ['DEMO-INV-605', 'thyroid', -16, 'UPI', 'Paid'],
      ['DEMO-INV-606', 'vitamin-d', -77, 'Debit card', 'Paid']
    ].map(([id, item, offset, method, status]) =>
      ({ id, item, date: offset === null ? '' : dayAt(offset), amount: items.get(item).price, method, status }));

    const conversations = [
      ['support', 'Patient Support', 'PS', 1, -1, 'Welcome to the demo patient portal. I can show you how this workspace is organized.', 'Thanks, I’m exploring the portal.', 'Use the sidebar to find appointments, reports, and account settings.'],
      ['booking', 'Booking Assistance', 'BA', 0, -2, 'You can browse the diagnostic catalogue and select several demo tests.', 'Where can I review my selection?', 'The Book a Test module has a Review selection button.'],
      ['documents', 'Report Support', 'RS', 1, -3, 'The report library includes a preview and PDF download for available demo reports.', 'I’ll try the sample download.', 'Look for an Available status in the report library.'],
      ['collection', 'Home Collection Support', 'HC', 0, -5, '', '', '']
    ].map(([id, title, initials, unread, offset, first, answer, last]) => ({
      id, title, initials, unread, pending: 0, draft: '', attachment: false,
      messages: first ? [
        { date: dayAt(offset), time: '10:10', text: first },
        { date: dayAt(offset), time: '10:14', text: answer, sent: true },
        { date: dayAt(offset), time: '10:16', text: last }
      ] : []
    }));
    const notifications = [
      ['appointments', 'Lab visit confirmed', 'Your sample comprehensive wellness visit is on the calendar.', -1, 'AP-2041'],
      ['collection', 'Home collection request submitted', 'Your fictional fasting blood sugar collection is awaiting confirmation.', 0, 'DEMO-HC-401'],
      ['reports', 'Complete Blood Count sample report available', 'You can preview the latest sample document in your report library.', -5, 'DEMO-RP-3101'],
      ['chat', 'Patient Support sent an update', 'Open your demo support inbox to read the conversation.', -1, 'support'],
      ['collection', 'Sample received at laboratory', 'The earlier demo collection reached the laboratory.', -16, 'DEMO-HC-402'],
      ['payments', 'Sample invoice available', 'The fictional payment appears in your billing history.', -5, 'DEMO-INV-601']
    ].map(([topic, title, detail, offset, key], index) =>
      ({ id: 'N-' + index, topic, title, detail, date: dayAt(offset), key, read: index > 2 }));

    const markerMonths = [];
    for (let index = -11; index <= 0; index++) {
      const month = new Date(now.getFullYear(), now.getMonth() + index, 1, 12);
      const sample = new Date(month);
      sample.setDate(index === 0 ? Math.min(now.getDate(), 15) : 15);
      const i = index + 11;
      markerMonths.push({
        month: localDate(month), measured: localDate(sample),
        glucose: [101, 96, 103, 99, 96, 101, 98, 102, 97, 100, 94, 96][i],
        lipids: [[187, 49, 111, 135], [182, 51, 108, 119], [193, 50, 116, 135],
          [188, 52, 110, 130], [191, 52, 113, 130], [185, 54, 107, 120],
          [187, 53, 109, 125], [192, 51, 114, 135], [188, 54, 108, 130],
          [184, 53, 107, 120], [189, 55, 110, 120], [185, 54, 106, 125]][i],
        vitamins: [[22, 345], [24, 358], [24, 370], [26, 367], [25, 389], [27, 394],
          [26, 407], [29, 405], [28, 420], [29, 430], [31, 419], [30, 432]][i]
      });
    }
    return { profile, appointments, reports, collections, payments, conversations, notifications, markerMonths };
  }

  const data = createDemoData();
  const modules = new Map(all('[data-patient-module]').map(section => [section.id, section]));
  const navLinks = all('.patient-nav [data-patient-view]');
  const titles = new Map(navLinks.map(link => [link.dataset.patientView, link.title]));
  const compactTitles = {
    overview: 'Overview', appointments: 'Appointments', packages: 'Packages', analytics: 'Analytics',
    collection: 'Collection', chat: 'Messages', payments: 'Billing'
  };
  const filters = new Map();
  const selectedTests = new Set();
  const appearance = { reminders: { appointments: true, reports: true, collection: true, chat: true } };
  const mobile = matchMedia('(max-width: 57.999rem)');
  const mobileChat = matchMedia('(max-width: 42rem)');
  const dialog = find('[data-patient-dialog]');
  const dialogContent = find('[data-patient-dialog-content]');
  const status = find('[data-patient-status]');
  let currentView = 'overview';
  let visibleMonth = fromDate(today);
  let selectedDay = today;
  let selectedCollection = data.collections[0].id;
  let selectedPackage = '';
  let currentChat = data.conversations[0];
  let chartRange = 6;
  let popover = '';
  let dialogTrigger;
  let toastTimer;
  let focusAfterDialog;

  function announce(message) {
    clearTimeout(toastTimer);
    status.textContent = message;
    toastTimer = setTimeout(() => { status.textContent = ''; }, 4300);
  }

  function facts(values) {
    return '<dl class="patient-facts">' + values.map(([label, value]) =>
      '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl>';
  }

  function chip(text) {
    const tones = {
      Available: 'success', Completed: 'success', Paid: 'success', Confirmed: 'success', 'Received at Laboratory': 'success',
      Requested: 'warning', Processing: 'warning', 'Under Review': 'warning', Pending: 'warning',
      Cancelled: 'danger', Refunded: 'info', 'Sample Collected': 'info', 'Collection Scheduled': 'info'
    };
    return '<span class="patient-chip" data-tone="' + (tones[text] || '') + '">' + esc(text) + '</span>';
  }

  function table(labels, rows, name, responsive = true) {
    return '<table class="patient-table' + (responsive ? ' patient-responsive-table' : '') +
      '" role="table" aria-label="' + esc(name) + '"><thead role="rowgroup"><tr role="row">' +
      labels.map(label => '<th scope="col" role="columnheader">' + esc(label) + '</th>').join('') +
      '</tr></thead><tbody role="rowgroup">' + rows.map(row => '<tr role="row">' +
      row.map((value, i) => '<td role="cell"' + (labels[i] === 'Actions' ? '' : ' data-label="' + esc(labels[i]) + '"') +
        '>' + value + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }

  function metric(label, value, glyph, tone = '', description = '', target = '', link = '') {
    return '<article class="patient-metric"><div class="patient-metric-head"><h3>' + label + '</h3>' + symbol(glyph, tone) +
      '</div><strong' + (typeof value === 'string' && value.startsWith('₹') ? ' class="patient-currency"' : '') +
      '><bdi>' + esc(value) + '</bdi></strong>' + (description ? '<p class="patient-muted">' + description + '</p>' : '') +
      (target ? routeLink(link + ' ' + icon('f061', true), target) : '') + '</article>';
  }

  function updateIdentity() {
    const name = data.profile.name;
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0].toUpperCase()).join('');
    for (const label of all('[data-patient-name]')) label.textContent = name;
    for (const avatar of all('[data-patient-initials]')) avatar.textContent = initials;
    const hour = new Date().getHours();
    const period = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
    find('[data-patient-greeting]').textContent = 'Good ' + period + ', ' + name.split(/\s+/)[0] + '!';
  }

  const appointmentName = entry => entry.tests ? entry.tests.map(nameOf).join(' + ') : nameOf(entry.item);
  const appointmentsUpcoming = () => data.appointments.filter(isUpcoming).sort(sortDate);
  const collectionRecords = () => data.collections.map(record => {
    const appointment = data.appointments.find(entry => entry.id === record.appointment);
    const status = appointment.status === 'Cancelled' || record.stage === 0 ? appointment.status : collectionStages[record.stage];
    return { ...record, item: appointment.item, date: appointment.date, time: appointment.time, status,
      title: appointmentName(appointment), address: 'Flat 0, Example House, Sample Lane, Demo City' };
  });

  function renderOverview() {
    const upcoming = appointmentsUpcoming();
    const available = data.reports.filter(report => report.status === 'Available');
    find('[data-patient-overview-metrics]').innerHTML = [
      metric('Upcoming Appointments', upcoming.length, 'f274', '', 'Lab visits and home collections', 'appointments', 'View appointments'),
      metric('Completed Tests', data.reports.length, 'f0c3', 'blue', 'Synthetic diagnostic test history', 'analytics', 'Explore test activity'),
      metric('Available Reports', available.length, 'f15c', 'violet', 'Sample documents ready to view', 'reports', 'Open report library'),
      metric('Home Collection Requests', data.collections.length, 'f015', 'sand', 'Upcoming and past requests', 'collection', 'Track collections')
    ].join('');
    const next = upcoming[0];
    const heading = '<div class="patient-card-heading"><h2>Next Appointment</h2>' + (next ? chip(next.status) : '') + '</div>';
    find('[data-patient-next-appointment]').innerHTML = heading + (next ?
      '<div class="patient-feature-body"><time class="patient-feature-date" datetime="' + next.date +
      '"><strong>' + fromDate(next.date).getDate() + '</strong><bdi>' + shortMonth.format(fromDate(next.date)) +
      '</bdi></time><div><h3>' + esc(appointmentName(next)) + '</h3><p>' + esc(displayTime(next.time)) + ' · ' +
      esc(next.type) + '</p><p class="patient-muted">Reference <bdi>DEMO-' + next.id + '</bdi></p></div></div>' +
      '<div class="patient-actions">' + action('View Appointment', 'appointment', next.id, 'primary') +
      action('Reschedule Request', 'reschedule-appointment', next.id, 'secondary') + '</div>' :
      empty('There are no upcoming demo appointments.') + routeLink('Browse tests', 'tests'));
    find('[data-patient-recent-reports]').innerHTML = [...data.reports].sort((a, b) => sortDate(b, a)).slice(0, 4).map(report =>
      '<div class="patient-row"><div class="patient-row-main">' + symbol('f15c', 'blue') + '<div><strong>' +
      esc(nameOf(report.item)) + '</strong><span class="patient-muted">' + esc(report.released ? displayDate(report.released) : 'Collected ' + displayDate(report.date)) +
      '</span></div></div><div class="patient-actions">' + chip(report.status) + reportActions(report) + '</div></div>').join('');
    find('[data-patient-activity]').innerHTML = [...data.notifications].filter(entry => entry.topic !== 'payments')
      .sort((a, b) => sortDate(b, a)).slice(0, 5).map(entry =>
        '<li>' + symbol(noticeTopics[entry.topic][1]) + '<div><strong>' + esc(entry.title) +
        '</strong><time class="patient-muted" datetime="' + entry.date + '">' + timeLabel(entry.date) + '</time></div></li>').join('') ||
      '<li>' + empty('There is no recent activity.') + '</li>';
  }


  const encodedId = id => '<bdi>' + esc(id) + '</bdi>';
  const dateCell = key => key ? '<time datetime="' + key + '"><bdi>' + displayDate(key) + '</bdi></time>' : '—';
  const cellActions = (...buttons) => '<div class="patient-actions">' + buttons.join('') + '</div>';

  function reportActions(report) {
    if (report.status === 'Available') {
      return action('View', 'report', report.id, 'link', ' aria-label="Preview ' + esc(report.id) + '"') + ' ' +
        action(icon('f019') + ' PDF', 'report-pdf', report.id, 'link', ' aria-label="Download sample PDF ' + esc(report.id) + '"');
    }
    return action('Track status', 'report', report.id, 'link', ' aria-label="Track report ' + esc(report.id) + '"');
  }

  const tableConfig = {
    appointments: {
      name: 'Appointment history', singular: 'appointment', dateLabel: 'Appointment date',
      statuses: ['Requested', 'Confirmed', 'Sample Collected', 'Completed', 'Cancelled'],
      labels: ['Appointment ID', 'Test / package', 'Appointment date', 'Preferred time', 'Collection type', 'Status', 'Actions'],
      records: () => data.appointments, searchText: entry => appointmentName(entry),
      cells: entry => [encodedId('DEMO-' + entry.id), esc(appointmentName(entry)), dateCell(entry.date),
        esc(displayTime(entry.time)), esc(entry.type), chip(entry.status),
        cellActions(action('View details', 'appointment', entry.id, 'link', ' aria-label="View appointment DEMO-' + entry.id + '"'))]
    },
    reports: {
      name: 'Digital reports', singular: 'report', dateLabel: 'Collection date',
      statuses: ['Processing', 'Under Review', 'Available'],
      labels: ['Report ID', 'Test name', 'Collection date', 'Report date', 'Status', 'Actions'],
      records: () => data.reports, searchText: entry => nameOf(entry.item),
      cells: entry => [encodedId(entry.id), esc(nameOf(entry.item)), dateCell(entry.date), dateCell(entry.released),
        chip(entry.status), cellActions(reportActions(entry))]
    },
    collection: {
      name: 'Collection history', singular: 'request', dateLabel: 'Preferred date',
      statuses: ['Requested', 'Appointment Confirmed', 'Collection Scheduled', 'Sample Collected', 'Received at Laboratory', 'Cancelled'],
      labels: ['Request ID', 'Test / package', 'Preferred date', 'Preferred time', 'Status', 'Actions'],
      records: () => collectionRecords().filter(entry => !isUpcomingCollection(entry)),
      searchText: entry => entry.title,
      cells: entry => [encodedId(entry.id), esc(entry.title), dateCell(entry.date), esc(displayTime(entry.time)),
        chip(entry.status), cellActions(action('View details', 'collection-select', entry.id))]
    },
    payments: {
      name: 'Payment history', singular: 'transaction', dateLabel: 'Payment date',
      statuses: ['Paid', 'Pending', 'Refunded'],
      labels: ['Invoice ID', 'Test / package', 'Payment date', 'Amount', 'Payment method', 'Status', 'Actions'],
      records: () => data.payments, searchText: entry => nameOf(entry.item),
      cells: entry => [encodedId(entry.id), esc(nameOf(entry.item)), dateCell(entry.date),
        encodedId(money.format(entry.amount)), esc(entry.method), chip(entry.status),
        cellActions(action(entry.status === 'Pending' ? 'View details' : 'View invoice', 'invoice', entry.id),
          entry.status === 'Pending' ? '' : action(icon('f019') + ' PDF', 'invoice-pdf', entry.id, 'link', ' aria-label="Download sample invoice ' + entry.id + '"'))]
    }
  };

  function tableRecords(kind) {
    const config = tableConfig[kind];
    const fields = filters.get(kind).elements;
    const query = fields.query.value;
    const from = fields.from.value;
    const to = fields.to.value;
    const rows = config.records().filter(entry =>
      (!fields.status.value || entry.status === fields.status.value) &&
      (!from || entry.date >= from) && (!to || (entry.date && entry.date <= to)) &&
      matches(entry.id + ' ' + config.searchText(entry) + ' ' + entry.status, query));
    return rows.sort((a, b) => fields.sort.value === 'oldest' ? sortDate(a, b) : sortDate(b, a));
  }

  function renderTable(kind) {
    const config = tableConfig[kind];
    const host = find('[data-patient-table="' + kind + '"]');
    const form = filters.get(kind);
    const reversedDates = form.elements.from.value && form.elements.to.value && form.elements.from.value > form.elements.to.value;
    const rows = reversedDates ? [] : tableRecords(kind);
    find('[data-patient-data-count]', host).textContent = reversedDates ? 'Choose an end date on or after the start date.' :
      rows.length + ' ' + config.singular + (rows.length === 1 ? '' : 's');
    find('[data-patient-table-rows]', host).innerHTML = rows.length ?
      table(config.labels, rows.map(config.cells), config.name) : empty('No ' + config.singular + 's match your filters.');
  }

  function setupTables() {
    for (const [kind, config] of Object.entries(tableConfig)) {
      const host = find('[data-patient-table="' + kind + '"]');
      host.innerHTML = '<form class="patient-filter-bar" data-patient-filters="' + kind + '">' +
        '<label>Search<input type="search" name="query" placeholder="Name or reference"></label>' +
        '<label>Status<select name="status">' + options([['', 'All statuses'], ...config.statuses]) + '</select></label>' +
        '<label>' + config.dateLabel + ' from<input type="date" name="from"></label>' +
        '<label>' + config.dateLabel + ' to<input type="date" name="to"></label>' +
        '<label>Sort by<select name="sort">' + options([['newest', 'Newest date'], ['oldest', 'Oldest date']]) + '</select></label>' +
        '<button type="reset" class="patient-button patient-secondary">Reset</button></form>' +
        '<p class="patient-muted patient-data-count" role="status" data-patient-data-count></p><div data-patient-table-rows></div>';
    }
    for (const form of all('[data-patient-filters]')) filters.set(form.dataset.patientFilters, form);
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function renderCalendar() {
    const first = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1, 12);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12).getDate();
    find('[data-patient-month]').textContent = monthFormat.format(first);
    const appointments = new Set(data.appointments.filter(entry => entry.status !== 'Cancelled').map(entry => entry.date));
    const days = Array.from({ length: last }, (_, index) => {
      const date = new Date(first.getFullYear(), first.getMonth(), index + 1, 12);
      const key = localDate(date);
      const hasAppointment = appointments.has(key);
      return '<button type="button" class="patient-calendar-day" data-patient-action="select-calendar" data-key="' + key +
        '" aria-label="' + fullDate.format(date) + (hasAppointment ? ', demo appointment' : '') +
        '" aria-pressed="' + (key === selectedDay) + '"' + (key === today ? ' aria-current="date"' : '') +
        (hasAppointment ? ' data-has-appointment' : '') + '>' + (index + 1) + '</button>';
    }).join('');
    const calendar = find('[data-patient-calendar]');
    calendar.innerHTML = weekdays.map(label => '<span class="patient-calendar-weekday">' + label + '</span>').join('') +
      '<span aria-hidden="true"></span>'.repeat(first.getDay()) + days;
  }

  function appointmentRows(entries) {
    return entries.map(entry => '<div class="patient-row"><div class="patient-row-main">' + symbol(entry.type === 'Lab visit' ? 'f0c3' : 'f015') +
      '<div><strong>' + esc(appointmentName(entry)) + '</strong><span class="patient-muted">' +
      esc(displayDate(entry.date) + ' · ' + displayTime(entry.time) + ' · ' + entry.type) +
      '</span></div></div><div class="patient-actions">' + chip(entry.status) +
      action('View', 'appointment', entry.id, 'link', ' aria-label="View appointment DEMO-' + entry.id + '"') + '</div></div>').join('');
  }

  function renderAgenda() {
    const upcoming = appointmentsUpcoming();
    const selected = data.appointments.filter(entry => entry.date === selectedDay).sort(sortDate);
    find('[data-patient-agenda]').innerHTML =
      '<section><div class="patient-card-heading"><h3>Selected day</h3>' + dateCell(selectedDay) + '</div>' +
      (selected.length ? appointmentRows(selected) : empty('There are no demo appointments on this date.')) + '</section>' +
      '<section><div class="patient-card-heading"><h3>Upcoming visits</h3></div>' +
      (upcoming.length ? appointmentRows(upcoming) : empty('There are no upcoming demo visits.')) + '</section>';
  }

  function renderAppointments() {
    renderCalendar();
    renderAgenda();
    renderTable('appointments');
  }

  function renderTestSelection() {
    const selected = [...selectedTests].map(id => items.get(id));
    const total = selected.reduce((sum, item) => sum + item.price, 0);
    find('[data-patient-test-selection]').innerHTML = selected.length ?
      '<p><strong>' + selected.length + ' test' + (selected.length === 1 ? '' : 's') + ' selected</strong> · ' +
      esc(money.format(total)) + ' illustrative total</p>' +
      cellActions(action('Review selection', 'review-tests', '', 'primary'), action('Clear selection', 'clear-tests')) :
      '<p>Select tests to review and request one home collection. Lab visits are listed separately under My Appointments.</p>';
  }

  function renderTests() {
    const form = filters.get('tests').elements;
    const listed = tests.filter(item => (!form.category.value || form.category.value === item.category) &&
      matches([item.title, item.description, item.keywords || ''].join(' '), form.query.value));
    if (form.sort.value === 'name') listed.sort((a, b) => a.title.localeCompare(b.title));
    if (form.sort.value === 'price') listed.sort((a, b) => a.price - b.price);
    if (form.sort.value === 'price-desc') listed.sort((a, b) => b.price - a.price);
    find('[data-patient-test-count]').textContent = listed.length + (listed.length === 1 ? ' test found' : ' tests found');
    find('[data-patient-test-results]').innerHTML = listed.map(item => {
      const selected = selectedTests.has(item.id);
      return '<article class="patient-card patient-test-card"><div class="patient-card-heading">' + symbol(item.glyph) +
        '<span class="patient-price"><bdi>' + esc(money.format(item.price)) + '</bdi></span></div><h3>' +
        esc(item.title) + '</h3><p>' + esc(item.description) + '</p>' +
        facts([['Sample type', catalogue.sample(item)], ['Preparation', catalogue.preparation(item)]]) +
        cellActions(action('View Details', 'diagnostic', item.id, 'link', ' aria-label="View details for ' + esc(item.title) + '"'),
          action('Book Test', 'book-test', item.id, 'primary', ' aria-label="Book ' + esc(item.title) + '"'),
          action(selected ? 'Selected' : 'Select', 'toggle-test', item.id, 'secondary',
            ' aria-pressed="' + selected + '" aria-label="' + (selected ? 'Remove ' : 'Select ') + esc(item.title) + '"')) + '</article>';
    }).join('') || empty('No diagnostic tests match these filters.');
    renderTestSelection();
  }

  function renderPackages() {
    const selected = items.get(selectedPackage);
    const selection = find('[data-patient-package-selection]');
    selection.hidden = !selected;
    selection.innerHTML = selected ? '<p><strong>Selected package</strong> · ' + esc(selected.title) + '</p>' +
      cellActions(bookingLink('Continue to Home Collection', selected.id), action('Clear selection', 'clear-package')) : '';
    find('[data-patient-packages]').innerHTML = packages.map((item, index) => {
      const featured = index === 0;
      const summary = item.tests.map(nameOf).join(' · ');
      const media = featured ? '<div class="patient-package-media"><img src="../assests/images/home1-package.webp" alt="" width="600" height="340" loading="lazy"></div>' : '';
      return '<article class="patient-card ' + (featured ? 'patient-package-feature' : 'patient-package-compact') + '">' +
        (!featured ? symbol(item.glyph, ['','blue','sand','violet'][index]) : '') +
        '<div class="patient-package-copy">' +
        '<h3>' + esc(item.title) + '</h3><p>' + esc(item.description) + '</p><p class="patient-muted">' +
        item.tests.length + ' included tests · ' + esc(summary) + '</p><p class="patient-price"><bdi>' + esc(money.format(item.price)) +
        '</bdi></p>' + cellActions(action('View Details', 'diagnostic', item.id, 'link', ' aria-label="View details for ' + esc(item.title) + '"'),
          action('Book Package', 'book-package', item.id, 'primary', ' aria-label="Book ' + esc(item.title) + '"')) + media + '</div></article>';
    }).join('');
  }

  function renderReports() {
    const count = value => data.reports.filter(entry => entry.status === value).length;
    find('[data-patient-report-metrics]').innerHTML = [
      metric('Total Reports', data.reports.length, 'f15c'),
      metric('Reports Available', count('Available'), 'f00c', 'blue'),
      metric('Reports Processing', count('Processing') + count('Under Review'), 'f017', 'sand', 'Includes reports under review')
    ].join('');
    renderTable('reports');
  }

  const isUpcomingCollection = entry => entry.date >= today &&
    ['Requested', 'Appointment Confirmed', 'Collection Scheduled'].includes(entry.status);

  function collectionTimeline(record) {
    const cancelled = record.status === 'Cancelled';
    return '<ol class="patient-timeline patient-collection-steps">' + collectionStages.map((label, index) =>
      '<li' + (index > record.stage ? ' data-pending' : '') +
      (index === record.stage && !cancelled ? ' aria-current="step"' : '') + '>' +
      symbol(index < record.stage || (index === record.stage && !cancelled) ? 'f00c' : 'f017') + '<div>' +
      esc(label) + '<p class="patient-muted">' +
      (index < record.stage || (index === record.stage && !cancelled) ? 'Recorded in demo' : cancelled ? 'Request cancelled' : 'Awaiting update') +
      '</p></div></li>').join('') + '</ol>';
  }

  function renderCollections() {
    const records = collectionRecords();
    const upcoming = records.filter(isUpcomingCollection).sort(sortDate);
    const record = records.find(entry => entry.id === selectedCollection);
    find('[data-patient-collection-list]').innerHTML = upcoming.map(entry =>
      '<button class="patient-collection-choice" type="button" data-patient-action="collection-select" data-key="' +
      entry.id + '" aria-pressed="' + (entry === record) + '"><span><strong>' + esc(entry.title) +
      '</strong><br><span class="patient-muted">' + esc(displayDate(entry.date)) + ' · ' + encodedId(entry.id) +
      '</span></span>' + chip(entry.status) + '</button>').join('') || empty('There are no upcoming demo collection requests.');
    find('[data-patient-collection-detail]').innerHTML = record ?
      '<div class="patient-card-heading"><h3 tabindex="-1" data-patient-collection-title>Collection tracking</h3>' + chip(record.status) + '</div>' +
      facts([['Request ID', record.id], ['Test / package', record.title], ['Preferred date', displayDate(record.date)],
        ['Preferred time', displayTime(record.time)], ['Fictional collection address', record.address]]) +
      collectionTimeline(record) + (isUpcomingCollection(record) ?
        cellActions(action('Reschedule Request', 'reschedule-collection', record.id, 'secondary'),
          action('Cancel Demo Request', 'cancel-collection', record.id, 'danger')) : '') :
      empty('Select a collection request to track its progress.');
    renderTable('collection');
  }

  function renderPayments() {
    const paid = data.payments.filter(entry => entry.status === 'Paid');
    const pending = data.payments.filter(entry => entry.status === 'Pending');
    find('[data-patient-payment-metrics]').innerHTML = [
      metric('Total Illustrative Payments', money.format(paid.reduce((sum, entry) => sum + entry.amount, 0)), 'f555'),
      metric('Pending Payments', money.format(pending.reduce((sum, entry) => sum + entry.amount, 0)), 'f017', 'sand'),
      metric('Available Invoices', data.payments.length - pending.length, 'f543', 'blue')
    ].join('');
    renderTable('payments');
  }


  const chartDefinitions = {
    glucose: { title: 'Blood Glucose History', preview: 'Health Marker Trends', type: 'line',
      caption: 'Illustrative fasting blood glucose, measured in mg/dL.',
      series: [{ label: 'Fasting blood glucose', unit: 'mg/dL', color: 'teal', value: row => row.glucose }] },
    'report-status': { title: 'My Report Overview', type: 'doughnut',
      caption: 'Synthetic reports by collection date and current status.',
      categories: ['Available', 'Processing', 'Under Review'], colors: ['teal', 'gold', 'blue'] },
    cholesterol: { title: 'Cholesterol Profile History', type: 'bar', caption: 'Four illustrative lipid measurements in mg/dL.',
      series: ['Total Cholesterol', 'HDL', 'LDL', 'Triglycerides'].map((label, index) =>
        ({ label, unit: 'mg/dL', color: ['teal', 'blue', 'violet', 'gold'][index], value: row => row.lipids[index] })) },
    activity: { title: 'Monthly Test Activity', preview: 'Diagnostic Test Activity', type: 'bar',
      caption: 'Completed diagnostic tests per month, drawn from the demo test history.',
      series: [{ label: 'Completed tests', unit: 'tests', color: 'teal',
        value: row => data.reports.filter(entry => entry.date.slice(0, 7) === row.month.slice(0, 7)).length }] },
    'appointment-activity': { title: 'Appointment Activity', type: 'line', area: true,
      caption: 'Completed visits and requests submitted per month.',
      series: [
        { label: 'Completed visits', unit: 'visits', color: 'teal',
          value: row => data.appointments.filter(entry => entry.status === 'Completed' && entry.date.slice(0, 7) === row.month.slice(0, 7)).length },
        { label: 'Requests submitted', unit: 'requests', color: 'blue',
          value: row => data.appointments.filter(entry => entry.requested.slice(0, 7) === row.month.slice(0, 7)).length }
      ] },
    vitamins: { title: 'Vitamin Test History', type: 'line', separate: true,
      caption: 'Vitamin D (ng/mL) and B12 (pg/mL) use separate axes.',
      series: [
        { label: 'Vitamin D', unit: 'ng/mL', color: 'teal', axis: 'y', value: row => row.vitamins[0] },
        { label: 'Vitamin B12', unit: 'pg/mL', color: 'blue', axis: 'y2', value: row => row.vitamins[1] }
      ] }
  };
  const charts = new Map();
  const chartMonth = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' });

  function setupCharts() {
    const add = (container, ids, preview = false) => {
      find(container).innerHTML = ids.map(id => {
        const key = (preview ? 'preview-' : '') + id;
        const chart = chartDefinitions[id];
        const title = preview ? chart.preview : chart.title;
        return '<article class="patient-card patient-chart-card" data-patient-chart="' + key + '">' +
          '<div class="patient-card-heading"><h3 id="patient-chart-' + key + '">' + title + '</h3>' +
          action('Export CSV', 'export-chart', key) + '</div><p class="patient-muted">' + chart.caption + '</p>' +
          '<div class="patient-chart-frame"><canvas dir="ltr" role="img" aria-labelledby="patient-chart-' + key +
          '" aria-describedby="patient-chart-summary-' + key + '">Open the data summary for chart values.</canvas></div>' +
          '<p class="patient-empty" data-patient-chart-empty hidden></p>' +
          '<div class="patient-chart-legend" aria-label="Chart series" data-patient-chart-legend></div>' +
          '<details class="patient-chart-summary" id="patient-chart-summary-' + key + '"><summary>View synthetic data</summary>' +
          '<div data-patient-chart-summary></div></details></article>';
      }).join('');
      for (const id of ids) {
        const key = (preview ? 'preview-' : '') + id;
        charts.set(key, { id, key, node: find('[data-patient-chart="' + key + '"]'), hidden: new Set(), chart: null });
      }
    };
    add('[data-patient-overview-charts]', ['glucose', 'activity'], true);
    add('[data-patient-analytics]', Object.keys(chartDefinitions));
  }

  function seriesData(state) {
    const definition = chartDefinitions[state.id];
    const periods = data.markerMonths.slice(-(state.key.startsWith('preview-') ? 6 : chartRange));
    const first = periods[0].month;
    if (definition.type === 'doughnut') {
      const rows = data.reports.filter(report => report.date >= first && report.date <= today);
      const values = definition.categories.map(category => rows.filter(report => report.status === category).length);
      return { labels: definition.categories, series: [{ label: 'Reports', unit: 'reports', values }], total: rows.length };
    }
    const measured = ['glucose', 'cholesterol', 'vitamins'].includes(state.id);
    return {
      labels: periods.map(row => chartMonth.format(fromDate(row.month))),
      dates: periods.map(row => measured ? row.measured : row.month),
      series: definition.series.map(series => ({ ...series, values: periods.map(series.value) })),
      measured
    };
  }

  function chartPalette() {
    const styles = getComputedStyle(document.body);
    const variable = name => styles.getPropertyValue(name).trim();
    return {
      teal: variable('--patient-chart-teal'), blue: variable('--patient-chart-blue'),
      violet: variable('--patient-chart-violet'), gold: variable('--patient-chart-gold'),
      'teal-fill': variable('--patient-chart-fill'), 'blue-fill': variable('--patient-chart-blue-fill'),
      border: variable('--color-border'), ink: variable('--color-heading'), text: variable('--color-muted'),
      surface: variable('--color-surface'), rtl: root.dir === 'rtl'
    };
  }

  const donutTotal = {
    id: 'patientDonutTotal',
    afterDraw(chart) {
      const { left, right, top, bottom } = chart.chartArea;
      const total = chart.data.datasets[0].data.reduce((sum, value) => sum + value, 0);
      const ctx = chart.ctx;
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = chart.options.color;
      ctx.font = '800 28px Inter, sans-serif';
      ctx.fillText(String(total), centerX, centerY - 9);
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText('Reports', centerX, centerY + 16);
      ctx.restore();
    }
  };

  function chartOptions(state, model, palette) {
    const definition = chartDefinitions[state.id];
    const donut = definition.type === 'doughnut';
    const font = { family: 'Inter, sans-serif', size: 14 };
    const tick = { color: palette.text, font, padding: 4 };
    const unit = model.series[0].unit;
    const axisTitle = text => ({ display: true, text, color: palette.text, font });
    const count = ['activity', 'appointment-activity'].includes(state.id);
    const tooltip = {
      rtl: palette.rtl, textDirection: palette.rtl ? 'rtl' : 'ltr',
      backgroundColor: palette.surface, titleColor: palette.ink, bodyColor: palette.ink,
      borderColor: palette.border, borderWidth: 1, padding: 9, titleFont: font, bodyFont: font,
      callbacks: {
        title: points => model.measured ? displayDate(model.dates[points[0].dataIndex]) : points[0]?.label,
        label: context => {
          if (donut) {
            return context.raw + ' reports (' + percent.format(model.total ? context.raw / model.total : 0) + ')';
          }
          return context.dataset.label + ': ' + context.raw + ' ' + model.series[context.datasetIndex].unit;
        }
      }
    };
    const y = {
      position: palette.rtl ? 'right' : 'left', beginAtZero: definition.type === 'bar' || definition.area,
      ticks: { ...tick, ...(count ? { precision: 0 } : {}) }, grid: { color: palette.border },
      ...(definition.separate || !count ? { title: axisTitle(definition.separate ? 'D · ' + unit : unit) } : {})
    };
    const scales = {
      x: { reverse: palette.rtl, ticks: { ...tick, maxRotation: 0, maxTicksLimit: 6 }, grid: { display: false } },
      y
    };
    if (definition.separate) {
      scales.y2 = {
        position: palette.rtl ? 'left' : 'right', ticks: tick, title: axisTitle('B12 · ' + model.series[1].unit),
        grid: { drawOnChartArea: false }
      };
    }
    return {
      responsive: true, maintainAspectRatio: false, animation: false, locale: 'en-IN',
      layout: { padding: palette.rtl ? { left: 30, right: 9 } : { left: 9, right: 30 } },
      color: palette.ink, cutout: '73%',
      interaction: { mode: donut ? 'nearest' : 'index', intersect: donut },
      plugins: { legend: { display: false }, tooltip }, scales: donut ? {} : scales
    };
  }

  function updateChart(state, palette) {
    const definition = chartDefinitions[state.id];
    const model = seriesData(state);
    const donut = definition.type === 'doughnut';
    const chartEmpty = donut && model.total === 0;
    const notice = find('[data-patient-chart-empty]', state.node);
    const frame = find('.patient-chart-frame', state.node);
    frame.hidden = chartEmpty || !window.Chart;
    notice.hidden = !frame.hidden;
    notice.textContent = chartEmpty ? 'No reports were collected in this period.' : 'The chart is unavailable. Open the data summary for all values.';

    if (!frame.hidden) {
      const datasets = donut ? [{
        data: model.series[0].values, backgroundColor: definition.colors.map(color => palette[color]),
        borderColor: palette.surface, borderWidth: 3, hoverOffset: 5
      }] : model.series.map((series, index) => ({
        label: series.label, data: series.values, borderColor: palette[series.color],
        backgroundColor: definition.area ? palette[series.color + '-fill'] : palette[series.color],
        pointBackgroundColor: palette.surface, pointRadius: 3, pointHoverRadius: 5, borderWidth: definition.type === 'line' ? 2.5 : 0,
        borderRadius: 5, tension: .36, fill: Boolean(definition.area),
        yAxisID: series.axis || 'y', hidden: state.hidden.has(index), maxBarThickness: 34
      }));
      const options = chartOptions(state, model, palette);
      if (state.chart) {
        state.chart.data = { labels: model.labels, datasets };
        state.chart.options = options;
      } else {
        state.chart = new window.Chart(find('canvas', frame), {
          type: definition.type, data: { labels: model.labels, datasets }, options, plugins: donut ? [donutTotal] : []
        });
      }
      if (donut) model.labels.forEach((_, index) => {
        if (state.chart.getDataVisibility(index) === state.hidden.has(index)) state.chart.toggleDataVisibility(index);
      });
      state.chart.update('none');
    }

    const legendEntries = donut ? model.labels.map((label, index) => ({
      label: label + ' ' + percent.format(model.total ? model.series[0].values[index] / model.total : 0),
      color: definition.colors[index]
    })) : model.series;
    const legend = find('[data-patient-chart-legend]', state.node);
    legend.innerHTML = legendEntries.map((entry, index) =>
      '<button type="button" data-patient-action="toggle-series" data-key="' + state.key + ':' + index +
      '" aria-pressed="' + !state.hidden.has(index) + '"><span class="patient-chart-swatch" aria-hidden="true" style="--patient-swatch:' +
      palette[entry.color] + '"></span>' + esc(entry.label) + '</button>').join('');

    const summaryRows = donut ? model.labels.map((label, index) => [esc(label), String(model.series[0].values[index])]) :
      model.labels.flatMap((label, index) => model.series.map(series =>
        [esc(model.measured ? displayDate(model.dates[index]) : label), esc(series.label), esc(series.values[index] + ' ' + series.unit)]));
    find('[data-patient-chart-summary]', state.node).innerHTML = table(
      donut ? ['Status', 'Reports'] : [model.measured ? 'Measured on' : 'Month', 'Series', 'Value'],
      summaryRows, definition.title + ' synthetic data', false);
  }

  function refreshCharts() {
    const module = modules.get(currentView);
    if (currentView !== 'analytics' && currentView !== 'overview') return;
    const palette = chartPalette();
    for (const state of charts.values()) if (module.contains(state.node)) updateChart(state, palette);
  }

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportCsv(file, rows) {
    const escapeCell = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
    download(file, '\uFEFF' + rows.map(row => row.map(escapeCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    announce('Synthetic CSV download started.');
  }

  function exportChart(state) {
    const model = seriesData(state);
    const rows = [['Synthetic demonstration data']];
    if (chartDefinitions[state.id].type === 'doughnut') {
      rows.push(['Status', 'Reports'], ...model.labels.map((label, index) => [label, model.series[0].values[index]]));
    } else {
      rows.push([model.measured ? 'Measurement date' : 'Month', ...model.series.map(series => series.label + ' (' + series.unit + ')')],
        ...model.dates.map((date, index) => [date, ...model.series.map(series => series.values[index])]));
    }
    exportCsv('demo-' + state.id + '.csv', rows);
  }


  function showDialog(title, body, trigger = document.activeElement) {
    if (!dialog.open) {
      dialogTrigger = trigger;
      focusAfterDialog = null;
    }
    dialog.removeAttribute('data-patient-drawer');
    find('#patient-dialog-title', dialog).textContent = title;
    dialogContent.innerHTML = body;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    (find('[data-patient-autofocus]', dialogContent) || find('.patient-dialog-heading button', dialog)).focus();
  }

  function openDiagnostic(id) {
    const item = items.get(id);
    const labels = item.tests ? item.tests.map(nameOf) : item.parameters;
    showDialog(item.title, '<p>' + esc(item.description) + '</p>' +
      facts([['Sample type', catalogue.sample(item)], ['Preparation', catalogue.preparation(item)],
        ['Illustrative price', money.format(item.price)], ['Illustrative turnaround', item.turnaround]]) +
      '<h3>' + (item.tests ? 'Included tests' : 'Example parameters') + '</h3><ul>' +
      labels.map(label => '<li>' + esc(label) + '</li>').join('') + '</ul><div class="patient-actions">' +
      action(item.tests ? 'Book Package' : 'Book Test', item.tests ? 'book-package' : 'book-test', item.id, 'primary') + '</div>');
    dialog.setAttribute('data-patient-drawer', '');
  }

  function reviewTests() {
    const chosen = [...selectedTests].map(id => items.get(id));
    if (!chosen.length) return;
    const subtotal = chosen.reduce((sum, item) => sum + item.price, 0);
    showDialog('Review selected tests', '<ul>' + chosen.map(item =>
      '<li>' + esc(item.title) + ' · ' + esc(money.format(item.price)) + '</li>').join('') +
      '</ul><p><strong>Illustrative total</strong> · ' + esc(money.format(subtotal)) +
      '</p><p>Continue to the home collection request form with these tests preselected.</p>' +
      bookingLink('Continue to Home Collection', chosen[0].id, chosen.slice(1).map(item => item.id)));
  }

  function comparePackages() {
    showDialog('Compare health packages', '<p>Included tests and prices are illustrative.</p>' +
      '<div class="patient-package-comparison">' + packages.map(item =>
        '<section class="patient-document"><h3>' + esc(item.title) + '</h3><strong>' + esc(money.format(item.price)) +
        '</strong><ul>' + item.tests.map(id => '<li>' + esc(nameOf(id)) + '</li>').join('') +
        '</ul>' + action('Book Package', 'book-package', item.id, 'primary', ' aria-label="Book ' + esc(item.title) + '"') + '</section>'
      ).join('') + '</div>');
  }

  function openAppointment(entry) {
    const reference = 'DEMO-' + entry.id;
    showDialog('Appointment details', '<div>' + chip(entry.status) + '</div><h3>' +
      esc(appointmentName(entry)) + '</h3>' + facts([['Reference', reference], ['Appointment date', displayDate(entry.date)],
      ['Preferred time', displayTime(entry.time)], ['Collection type', entry.type]]) +
      (isUpcoming(entry) ? cellActions(action('Reschedule Request', 'reschedule-appointment', entry.id, 'secondary'),
        action('Cancel Demo Appointment', 'cancel-appointment', entry.id, 'danger')) : ''));
  }

  function changeRequest(kind, id, cancel) {
    const collection = kind === 'collection' ? data.collections.find(entry => entry.id === id) : null;
    const appointment = data.appointments.find(entry => entry.id === (collection ? collection.appointment : id));
    if (!appointment || !isUpcoming(appointment) || !canManage(appointment)) return;
    const kindLabel = collection ? 'collection request' : 'appointment';
    const identifier = collection ? collection.id : 'DEMO-' + appointment.id;
    const attributes = ' data-patient-change-request data-kind="' + kind + '" data-key="' + id + '"';
    const heading = cancel ? 'Cancel demo ' : 'Request a new time for this ';
    if (cancel) {
      showDialog(heading + kindLabel, '<p>Cancel the demo ' + kindLabel + ' <bdi>' + identifier +
        '</bdi> for ' + esc(appointmentName(appointment)) + ' on ' + displayDate(appointment.date) + '?</p>' +
        '<p class="patient-muted">This change applies to this portal session.</p><form' + attributes + ' data-cancel>' +
        '<div class="patient-actions"><button class="patient-button patient-secondary" type="button" data-patient-action="close-dialog" data-patient-autofocus>Keep request</button>' +
        '<button class="patient-button patient-danger" type="submit">Confirm demo cancellation</button></div></form>');
      return;
    }
    showDialog(heading + kindLabel, '<p><bdi>' + identifier + '</bdi> · ' + esc(appointmentName(appointment)) +
      '</p><p>Choose a new preferred date and time for this demo request.</p><form' + attributes + '>' +
      '<label class="patient-field">Preferred date<input type="date" name="date" min="' + today +
      '" value="' + appointment.date + '" data-patient-autofocus required></label>' +
      '<label class="patient-field">Preferred time<input type="time" name="time" value="' + appointment.time + '" required></label>' +
      '<p class="patient-muted" data-patient-request-feedback role="status"></p>' +
      '<div class="patient-actions"><button class="patient-button patient-primary" type="submit">Save demo request</button></div></form>');
  }

  function saveRequest(form) {
    const kind = form.dataset.kind;
    const key = form.dataset.key;
    const collection = data.collections.find(entry => kind === 'collection' ? entry.id === key : entry.appointment === key);
    const appointment = data.appointments.find(entry => entry.id === (kind === 'collection' ? collection.appointment : key));
    const cancel = form.hasAttribute('data-cancel');
    if (!cancel) {
      const date = form.elements.date.value;
      const time = form.elements.time.value;
      if (date === appointment.date && time === appointment.time) {
        find('[data-patient-request-feedback]', form).textContent = 'Choose a different date or time.';
        return;
      }
      appointment.date = date;
      appointment.time = time;
    }
    appointment.status = cancel ? 'Cancelled' : 'Requested';
    if (collection && !cancel) collection.stage = 0;
    const topic = kind === 'collection' ? 'collection' : 'appointments';
    const eventTitle = cancel ? 'Demo cancellation recorded' : 'Demo reschedule request saved';
    const affected = new Set([appointment.id, collection?.id]);
    for (const notice of data.notifications) if (affected.has(notice.key)) notice.read = true;
    data.notifications.unshift({
      id: 'N-' + (++newNoticeId), topic, title: eventTitle,
      detail: appointmentName(appointment) + (cancel ? ' · Cancelled' : ' · New preference: ' + displayDate(appointment.date) + ' at ' + displayTime(appointment.time)),
      date: today, key, read: false
    });
    dialog.close();
    renderCurrent();
    renderNotices();
    announce(eventTitle + ' for this session.');
  }

  const illustrativeResults = {
    cbc: ['4.7 × 10^6/µL', '6.3 × 10^3/µL', '248 × 10^3/µL', '14.2 g/dL'],
    lipid: ['185 mg/dL', '54 mg/dL', '106 mg/dL', '125 mg/dL'],
    thyroid: ['1.21 ng/mL', '8.4 µg/dL', '2.1 µIU/mL'],
    iron: ['93 µg/dL', '64 ng/mL', '28%'],
    hba1c: ['5.5%'], 'urine-routine': ['Clear', 'Trace', 'Absent'],
    'vitamin-d': ['29 ng/mL'], 'vitamin-b12': ['405 pg/mL'],
    lft: ['23 U/L', '21 U/L', '0.7 mg/dL', '4.3 g/dL'],
    kft: ['0.88 mg/dL', '14 mg/dL'], fbs: ['98 mg/dL'],
    electrolyte: ['139 mmol/L', '4.2 mmol/L', '102 mmol/L', '24 mmol/L']
  };
  const reportDisclaimer = 'SAMPLE — NOT A MEDICAL REPORT';
  const reportNote = 'Fictional values for layout demonstration. Discuss actual laboratory results with a qualified healthcare professional.';

  function reportValues(report) {
    return items.get(report.item).parameters.map((parameter, index) => [parameter, illustrativeResults[report.item][index]]);
  }

  function openReport(report) {
    const title = nameOf(report.item);
    const available = report.status === 'Available';
    let details = '';
    if (available) {
      details = table(['Parameter', 'Illustrative value'], reportValues(report).map(row => row.map(esc)), 'Illustrative sample results', false) +
        '<p class="patient-muted">' + reportNote + '</p>';
    } else {
      const steps = ['Sample collected', 'Processing', 'Under Review', 'Available'];
      const stage = steps.indexOf(report.status);
      details = '<ol class="patient-timeline patient-collection-steps">' + steps.map((label, index) =>
        '<li' + (index === stage ? ' aria-current="step"' : '') + (index > stage ? ' data-pending' : '') + '>' +
        symbol(index < stage ? 'f00c' : 'f017') + '<div><strong>' + label + '</strong><p class="patient-muted">' +
        (index === 0 ? displayDate(report.date) : index === stage ? 'Current demo status' : index < stage ? 'Recorded in demo' : 'Awaiting update') +
        '</p></div></li>').join('') + '</ol>';
    }
    showDialog(available ? 'Sample report preview' : 'Track report status',
      '<article class="patient-document"><p><strong>Vitala Lab</strong></p><p class="patient-document-label">' + reportDisclaimer + '</p>' +
      '<h3>' + esc(title) + '</h3><div>' + chip(report.status) + '</div>' +
      facts([['Synthetic report reference', report.id], ['Sample type', catalogue.sample(items.get(report.item))],
        ['Collection date', displayDate(report.date)], ['Report date', displayDate(report.released)]]) +
      details + '</article>' + (available ?
        cellActions(action(icon('f019') + ' Download Sample PDF', 'report-pdf', report.id, 'primary')) : ''));
  }

  const invoiceDisclaimer = 'SAMPLE — NOT A PAYMENT RECEIPT';
  const invoiceNote = 'Synthetic billing example. No payment was processed by this portal.';
  function openInvoice(entry) {
    showDialog(entry.status === 'Pending' ? 'Demo transaction details' : 'Sample invoice',
      '<article class="patient-document"><p><strong>Vitala Lab</strong></p><p class="patient-document-label">' + invoiceDisclaimer +
      '</p><h3>' + esc(nameOf(entry.item)) + '</h3><div>' + chip(entry.status) + '</div>' +
      facts([['Invoice ID', entry.id], ['Payment date', displayDate(entry.date)], ['Payment method', entry.method],
        ['Illustrative amount', money.format(entry.amount)]]) + '<p class="patient-muted">' + invoiceNote + '</p></article>' +
      (entry.status !== 'Pending' ? cellActions(action(icon('f019') + ' Download sample invoice', 'invoice-pdf', entry.id, 'primary')) : ''));
  }

  // PDF 1.4 with built-in fonts. Every stream is ASCII so byte offsets match string offsets.
  function samplePdf(title, label, fields, note) {
    const pdfText = value => String(value).replace(/[\\()]/g, '\\$&')
      .replaceAll('—', '\\227').replaceAll('×', '\\327').replaceAll('µ', '\\265')
      .replaceAll('₹', 'INR ').replace(/[^\x20-\x7E]/g, '-');
    const wrap = (value, limit) => String(value).split(' ').reduce((lines, word) => {
      const i = lines.length - 1;
      if (lines[i].length + word.length + 1 > limit && lines[i]) lines.push(word);
      else lines[i] += (lines[i] ? ' ' : '') + word;
      return lines;
    }, ['']);
    const text = (value, x, y, size, bold, color) =>
      color + ' rg BT /' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf ' + x + ' ' + y + ' Td (' + pdfText(value) + ') Tj ET';
    const ink = '.06 .16 .26';
    const muted = '.28 .36 .43';
    const stream = [
      '.90 .97 .96 rg 0 673 595 169 re f',
      '.03 .38 .42 rg 0 836 595 6 re f',
      text('Vitala Lab', 48, 787, 25, true, ink),
      text(label, 48, 747, 15, true, '.64 .12 .19'),
      text(title, 48, 711, 18, true, ink)
    ];
    let y = 637;
    for (const [key, value] of fields) {
      stream.push(text(key, 48, y, 11, true, muted));
      const lines = wrap(value, 60);
      for (const line of lines) {
        y -= 18;
        stream.push(text(line, 48, y, 14, false, ink));
      }
      y -= 25;
      stream.push('.86 .90 .92 RG 48 ' + (y + 12) + ' m 547 ' + (y + 12) + ' l S');
    }
    y -= 11;
    for (const line of wrap(note, 79)) {
      stream.push(text(line, 48, y, 11, false, muted));
      y -= 15;
    }
    stream.push(text('Vitala Lab Patient Portal  /  Synthetic demonstration data', 48, 45, 11, false, muted),
      text('1 / 1', 522, 45, 11, false, muted));
    const content = stream.join('\n') + '\n';
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream'
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = objects.map((obj, index) => {
      const offset = pdf.length;
      pdf += (index + 1) + ' 0 obj\n' + obj + '\nendobj\n';
      return offset;
    });
    const crossReference = pdf.length;
    return pdf + 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n' +
      offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
      'trailer\n<< /Root 1 0 R /Size ' + (objects.length + 1) + ' >>\nstartxref\n' + crossReference + '\n%%EOF\n';
  }

  function downloadReport(report) {
    if (!report || report.status !== 'Available') return;
    download(report.id + '.pdf', samplePdf(nameOf(report.item), reportDisclaimer, [
      ['Synthetic reference', report.id], ['Collection date', displayDate(report.date)], ['Report date', displayDate(report.released)],
      ...reportValues(report)
    ], reportNote), 'application/pdf');
    announce('Sample report download started.');
  }

  function downloadInvoice(entry) {
    if (!entry || entry.status === 'Pending') return;
    download(entry.id + '.pdf', samplePdf(nameOf(entry.item), invoiceDisclaimer, [
      ['Synthetic invoice reference', entry.id], ['Payment date', displayDate(entry.date)],
      ['Payment method', entry.method], ['Payment status', entry.status], ['Illustrative amount', money.format(entry.amount)]
    ], invoiceNote), 'application/pdf');
    announce('Sample invoice download started.');
  }

  function exportPayments() {
    exportCsv('demo-payment-history.csv', [['Synthetic demonstration data'],
      ['Invoice ID', 'Test / package', 'Payment date', 'Amount (INR)', 'Payment method', 'Status'],
      ...tableRecords('payments').map(entry => [entry.id, nameOf(entry.item), entry.date, entry.amount, entry.method, entry.status])]);
  }


  let newNoticeId = data.notifications.length;

  function syncPopover(name = '', focus = false) {
    const previous = popover;
    popover = name;
    for (const button of all('[data-patient-popover]')) {
      const open = button.dataset.patientPopover === name;
      button.setAttribute('aria-expanded', String(open));
      find('[data-patient-popover-panel="' + button.dataset.patientPopover + '"]').hidden = !open;
      if (focus && button.dataset.patientPopover === previous) button.focus();
    }
  }

  function renderNotices() {
    const fields = filters.get('notices').elements;
    const ordered = [...data.notifications].sort((a, b) => sortDate(b, a));
    const filtered = ordered.filter(entry => (!fields.read.value || !entry.read) &&
      (!fields.category.value || fields.category.value === entry.topic));
    const preview = ordered.filter(entry => appearance.reminders[entry.topic] !== false);
    const unread = preview.filter(entry => !entry.read).length;
    const count = find('[data-patient-notice-count]');
    count.textContent = unread;
    count.hidden = unread === 0;
    find('[data-patient-popover="notices"]').setAttribute('aria-label', 'Notifications, ' + unread + ' unread');
    find('[data-patient-notice-preview]').innerHTML = preview.slice(0, 4).map(entry =>
      '<div class="patient-notice-preview-row">' +
      routeLink(esc(entry.title), noticeTopics[entry.topic][2], 'link', entry.key) +
      '<time class="patient-muted" datetime="' + entry.date + '">' + timeLabel(entry.date) + (entry.read ? '' : ' · Unread') + '</time></div>').join('') ||
      empty('There are no notifications for the enabled categories.');
    find('[data-patient-notices]').innerHTML = filtered.map(entry =>
      '<li>' + symbol(noticeTopics[entry.topic][1]) + '<div><strong>' + esc(entry.title) + '</strong><p>' +
      esc(entry.detail) + '</p><time class="patient-muted" datetime="' + entry.date + '">' + timeLabel(entry.date) +
      (entry.read ? '' : ' · Unread') + '</time><div class="patient-actions">' +
      routeLink('Open related item ' + icon('f061', true), noticeTopics[entry.topic][2], 'link', entry.key) +
      (entry.read ? '' : action('Mark as read', 'notice-read', entry.id)) +
      action('Delete', 'notice-delete', entry.id, 'link', ' aria-label="Delete ' + esc(entry.title) + '"') + '</div></div></li>').join('') ||
      '<li>' + empty('No notifications match this view.') + '</li>';
  }

  function markLinkedNotice(view, key) {
    for (const notice of data.notifications) {
      if (notice.key === key && noticeTopics[notice.topic][2] === view) notice.read = true;
    }
    renderNotices();
  }

  const messenger = find('[data-patient-messenger]');
  const composer = find('[data-patient-composer]');
  const messageInput = find('#patient-message');
  const chatLive = find('[data-patient-chat-status]');
  const demoAttachment = '<a href="../assests/reports/vitala-sample-report.pdf" download>Sample report PDF</a>';
  const lastMessage = conversation => conversation.messages.at(-1);
  const chatPreview = entry => entry ? [entry.text, entry.file ? 'Sample report PDF' : ''].filter(Boolean).join(' · ') : 'Start a demo conversation';

  function syncChatCounts() {
    const unread = data.conversations.reduce((sum, conversation) => sum + conversation.unread, 0);
    for (const count of all('[data-patient-chat-count]')) {
      count.textContent = unread;
      count.hidden = !unread;
    }
    find('[data-patient-chat-shortcut]').setAttribute('aria-label', 'Messages, ' + unread + ' unread');
  }

  function renderChatList() {
    const query = find('[data-patient-chat-search]').value;
    const conversations = data.conversations.filter(entry => matches(entry.title + ' ' + chatPreview(lastMessage(entry)), query));
    conversations.sort((a, b) => {
      const first = lastMessage(a);
      const second = lastMessage(b);
      return first && second ? sortDate(second, first) : Number(Boolean(second)) - Number(Boolean(first));
    });
    find('[data-patient-conversations]').innerHTML = conversations.map(entry => {
      const last = lastMessage(entry);
      return '<button class="patient-chat-choice" type="button" data-patient-action="chat-select" data-key="' + entry.id +
        '" aria-pressed="' + (entry === currentChat) + '"><span class="patient-avatar" aria-hidden="true">' + entry.initials +
        '</span><span><strong>' + esc(entry.title) + '</strong><span class="patient-muted patient-chat-preview" dir="auto">' +
        esc(chatPreview(last)) + '</span><span class="patient-muted">' +
        (last ? esc(timeLabel(last.date) + ' · ' + displayTime(last.time)) : 'No messages') +
        (entry.unread ? ' · ' + entry.unread + ' unread' : '') + '</span></span></button>';
    }).join('') || empty('No conversations match your search.');
    syncChatCounts();
  }

  function syncAttachment() {
    const caption = find('[data-patient-attachment]');
    caption.hidden = !currentChat.attachment;
    caption.innerHTML = currentChat.attachment ? 'Attached in demo: Sample report PDF ' +
      action('Remove', 'remove-attachment') : '';
    messageInput.required = !currentChat.attachment;
  }

  function renderChat() {
    const visible = currentView === 'chat' && (!mobileChat.matches || messenger.hasAttribute('data-chat-open'));
    if (visible) currentChat.unread = 0;
    renderChatList();
    const header = find('[data-patient-chat-header]');
    header.innerHTML = '<div class="patient-row-main"><button class="patient-icon-button patient-outlined patient-chat-back" type="button" ' +
      'data-patient-action="chat-back" aria-label="Back to conversations">' + icon('f060', true) +
      '</button><span class="patient-avatar" aria-hidden="true">' + currentChat.initials +
      '</span><div><h3 tabindex="-1" data-patient-chat-title>' + esc(currentChat.title) +
      '</h3><span class="patient-muted">Demo support desk</span></div></div><button class="patient-icon-button patient-outlined" ' +
      'type="button" aria-label="Conversation information" title="Conversation information" data-patient-action="chat-info">' + icon('f05a') + '</button>';
    const log = find('[data-patient-chat-log]');
    let previous = '';
    log.innerHTML = currentChat.messages.map(entry => {
      const separator = entry.date === previous ? '' : '<p class="patient-chat-date">' + displayDate(entry.date) + '</p>';
      previous = entry.date;
      return separator + '<div class="patient-message"' + (entry.sent ? ' data-outgoing' : '') + '><p dir="auto">' +
        (entry.text ? esc(entry.text) : '') + (entry.file ? (entry.text ? '<br>' : '') + demoAttachment : '') +
        '</p><time datetime="' + entry.date + 'T' + entry.time + '">' + (entry.sent ? 'You' : esc(currentChat.title)) +
        ' · ' + esc(displayTime(entry.time)) + '</time></div>';
    }).join('') || empty('No messages yet. Send a fictional message to start the demo.');
    log.scrollTop = log.scrollHeight;
    find('[data-patient-typing]').hidden = !currentChat.pending;
    messageInput.value = currentChat.draft;
    syncAttachment();
  }

  function openConversation(id, focus = true) {
    const entry = data.conversations.find(item => item.id === id);
    if (!entry) return;
    currentChat = entry;
    messenger.setAttribute('data-chat-open', '');
    markLinkedNotice('chat', id);
    renderChat();
    if (focus) find('[data-patient-chat-title]').focus({ preventScroll: true });
  }

  function makeMessage(text, sent = false, file = false) {
    const timestamp = new Date();
    const time = String(timestamp.getHours()).padStart(2, '0') + ':' + String(timestamp.getMinutes()).padStart(2, '0');
    return { date: localDate(timestamp), time, text, sent, file };
  }

  const deskResponses = {
    support: 'Thanks for exploring the demo. You can browse your profile and preferences from the account menu.',
    booking: 'To try the booking flow, choose a test in the catalogue and open the home collection form.',
    documents: 'The report library shows sample status tracking, previews, and PDF downloads.',
    collection: 'Open Home Collection to see the demo request and its tracking timeline.'
  };

  function sendMessage() {
    const entry = currentChat;
    const value = messageInput.value.trim();
    if (!value && !entry.attachment) {
      messageInput.setCustomValidity('Write a fictional message or add the sample attachment.');
      messageInput.reportValidity();
      return;
    }
    entry.messages.push(makeMessage(value, true, entry.attachment));
    entry.draft = '';
    entry.attachment = false;
    entry.pending++;
    renderChat();
    chatLive.textContent = 'Demo message added. The support desk is typing.';
    messageInput.focus();
    setTimeout(() => {
      entry.messages.push(makeMessage(deskResponses[entry.id]));
      entry.pending--;
      const visible = entry === currentChat && currentView === 'chat' &&
        (!mobileChat.matches || messenger.hasAttribute('data-chat-open'));
      if (visible) {
        renderChat();
        chatLive.textContent = 'New demo message from ' + entry.title + '. ' + deskResponses[entry.id];
      } else {
        entry.unread++;
        data.notifications.unshift({
          id: 'N-' + (++newNoticeId), topic: 'chat', title: 'New demo support reply',
          detail: entry.title + ' replied in the demo inbox.', date: dayAt(0), key: entry.id, read: false
        });
        renderChatList();
        renderNotices();
        if (currentView === 'overview') renderOverview();
      }
    }, 900);
  }

  function loadProfile() {
    const form = find('[data-patient-profile-form]');
    for (const field of all('input, select', form)) {
      field.value = data.profile[field.name];
      field.setCustomValidity('');
    }
    form.elements.birth.max = today;
  }

  function editProfile(editing, focus = true) {
    const form = find('[data-patient-profile-form]');
    const button = find('[data-patient-action="edit-profile"]');
    loadProfile();
    for (const fieldset of all('fieldset', form)) fieldset.disabled = !editing;
    find('[data-patient-profile-actions]').hidden = !editing;
    button.hidden = editing;
    if (focus) (editing ? form.elements.name : button).focus();
  }

  function syncAppearance() {
    find('[data-patient-theme]').value = root.dataset.theme;
    find('[data-patient-direction]').value = root.dir;
  }

  function renderSettings() {
    syncAppearance();
    const form = find('[data-patient-account-form]');
    form.elements.contact.value = data.profile.contact;
    form.elements.language.value = data.profile.language;
  }

  const renderers = {
    overview: renderOverview, appointments: renderAppointments, tests: renderTests, packages: renderPackages,
    reports: renderReports, collection: renderCollections, payments: renderPayments, chat: renderChat,
    notifications: renderNotices, settings: renderSettings
  };

  function renderCurrent() {
    renderers[currentView]?.();
    refreshCharts();
  }

  function focusModule() {
    find('h2[tabindex="-1"]', modules.get(currentView))?.focus({ preventScroll: true });
  }

  const sidebar = find('.patient-sidebar');
  const workspace = find('.patient-workspace');
  const sidebarToggle = find('[data-patient-sidebar-toggle]');
  const scrim = find('.patient-scrim');

  function syncSidebar(open = false) {
    const offCanvas = mobile.matches;
    shell.toggleAttribute('data-drawer-open', offCanvas && open);
    scrim.hidden = !offCanvas || !open;
    sidebar.inert = offCanvas && !open;
    workspace.inert = offCanvas && open;
    sidebarToggle.setAttribute('aria-expanded', String(offCanvas ? open : !shell.hasAttribute('data-collapsed')));
  }

  function toggleSidebar() {
    if (mobile.matches) {
      const open = !shell.hasAttribute('data-drawer-open');
      syncSidebar(open);
      (open ? find('.patient-drawer-close', sidebar) : sidebarToggle).focus();
    } else {
      shell.toggleAttribute('data-collapsed');
      syncSidebar();
    }
  }

  function viewFromUrl() {
    const id = location.hash.slice(1);
    return modules.has(id) ? id : 'overview';
  }

  function openRelated(view, key) {
    if (view === 'appointments') openAppointment(data.appointments.find(entry => entry.id === key));
    if (view === 'reports') openReport(data.reports.find(entry => entry.id === key));
    if (view === 'payments') openInvoice(data.payments.find(entry => entry.id === key));
    if (view === 'tests' || view === 'packages') openDiagnostic(key);
    if (view === 'chat') openConversation(key);
    if (view === 'collection') {
      selectedCollection = key;
      renderCollections();
      if (!dialog.open) find('[data-patient-collection-title]').focus({ preventScroll: true });
    }
  }

  function navigate(view, key = '', updateHistory = true, focus = true) {
    const changed = view !== currentView;
    currentView = view;
    if (updateHistory && location.hash !== '#' + view) history.pushState(null, '', '#' + view);
    for (const [id, module] of modules) module.hidden = id !== view;
    for (const link of navLinks) {
      if (link.dataset.patientView === view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const title = titles.get(view);
    const heading = find('[data-patient-title]');
    heading.setAttribute('aria-label', title);
    find('.patient-title-full', heading).textContent = title;
    find('.patient-title-compact', heading).textContent = compactTitles[view] || title;
    document.title = title + ' | Vitala Lab Patient Portal';
    syncPopover();
    syncSidebar();
    if (changed || focus) window.scrollTo(0, 0);
    renderCurrent();
    if (key) {
      markLinkedNotice(view, key);
      openRelated(view, key);
      const hidesDialog = ['chat', 'collection'].includes(view);
      if (dialog.open && hidesDialog) {
        focusAfterDialog = view === 'chat' ?
          find('[data-patient-chat-title]') : find('[data-patient-collection-title]');
        dialog.close();
      }
    } else if (focus && dialog.open) {
      focusAfterDialog = find('h2[tabindex="-1"]', modules.get(view));
      dialog.close();
    } else if (focus) focusModule();
  }

  function searchEntries(query) {
    const groups = [
      ['Portal section', [...titles].map(([view, title]) => ({ view, title }))],
      ['Diagnostics', catalogue.items.map(item =>
        ({ view: item.tests ? 'packages' : 'tests', key: item.id, title: item.title, terms: item.keywords }))],
      ['Appointment', data.appointments.map(entry =>
        ({ view: 'appointments', key: entry.id, title: appointmentName(entry), terms: 'DEMO-' + entry.id + ' ' + entry.status,
          detail: 'DEMO-' + entry.id }))],
      ['Report', data.reports.map(entry =>
        ({ view: 'reports', key: entry.id, title: nameOf(entry.item), terms: entry.id + ' ' + entry.status, detail: entry.id }))],
      ['Home collection', collectionRecords().map(entry =>
        ({ view: 'collection', key: entry.id, title: entry.title, terms: entry.id + ' ' + entry.status, detail: entry.id }))],
      ['Invoice', data.payments.map(entry =>
        ({ view: 'payments', key: entry.id, title: nameOf(entry.item), terms: entry.id + ' ' + entry.status, detail: entry.id }))],
      ['Support conversation', data.conversations.map(entry => ({ view: 'chat', key: entry.id, title: entry.title }))]
    ];
    return groups.flatMap(([group, entries]) => entries.filter(entry =>
      matches([group, entry.title, entry.terms || ''].join(' '), query)).map(entry => ({ ...entry, group })));
  }

  function renderSearch() {
    const query = find('[data-patient-global-query]', dialogContent).value.trim();
    const results = query ? searchEntries(query) : searchEntries('').filter(entry => entry.group === 'Portal section');
    find('[data-patient-global-count]', dialogContent).textContent = query ?
      results.length + ' result' + (results.length === 1 ? '' : 's') : 'Browse portal sections';
    find('[data-patient-global-results]', dialogContent).innerHTML = results.map(({ title, view, key, group, detail }) =>
      '<a href="#' + view + '" data-patient-view="' + view + '" data-key="' + esc(key) +
      '"><strong>' + esc(title) + '</strong><span class="patient-muted">' + esc(group) +
      (detail ? ' · ' + encodedId(detail) : '') + '</span></a>').join('') || empty('No portal items match your search.');
  }

  function openSearch() {
    showDialog('Search patient portal', '<label class="patient-field">Search<input type="search" data-patient-global-query ' +
      'data-patient-autofocus placeholder="Try a test, appointment or report reference"></label>' +
      '<p class="patient-muted" role="status" data-patient-global-count></p>' +
      '<div class="patient-search-results" data-patient-global-results></div>');
    renderSearch();
  }


  function restoreAction(name, key, fallback) {
    const button = all('[data-patient-action="' + name + '"]').find(node => node.dataset.key === key && node.offsetWidth);
    (button || fallback)?.focus({ preventScroll: true });
  }

  function refreshFiltered(kind) {
    if (kind === 'tests') renderTests();
    else if (kind === 'notices') renderNotices();
    else renderTable(kind);
  }

  function bookTest(id) {
    showDialog('Book a diagnostic test', '<h3>' + esc(nameOf(id)) +
      '</h3><p>Continue to the demonstration form to request sample collection at home.</p>' +
      cellActions(bookingLink('Continue to Home Collection', id),
        action(selectedTests.has(id) ? 'Remove from selection' : 'Add to selection', 'toggle-test', id, 'secondary')));
  }

  function bookPackage(id) {
    selectedPackage = id;
    renderPackages();
    showDialog('Book a health package', '<h3>' + esc(nameOf(id)) + '</h3><p>' +
      esc(money.format(items.get(id).price)) + ' illustrative price. Continue to request sample collection at home.</p>' +
      cellActions(bookingLink('Continue to Home Collection', id), action('Clear selection', 'clear-package', '', 'secondary')));
  }

  function updateNotice(command, key) {
    if (command === 'notice-all') data.notifications.forEach(entry => { entry.read = true; });
    if (command === 'notice-read') data.notifications.find(entry => entry.id === key).read = true;
    if (command === 'notice-delete') data.notifications = data.notifications.filter(entry => entry.id !== key);
    renderNotices();
    if (currentView === 'overview') renderOverview();
    if (command !== 'notice-all') {
      const fallback = find('#patient-notifications-heading');
      restoreAction('notice-delete', key, find('[data-patient-notices] a') || fallback);
    }
    announce(command === 'notice-all' ? 'All demo notifications marked as read.' :
      command === 'notice-read' ? 'Demo notification marked as read.' : 'Demo notification deleted.');
  }

  const actions = {
    sidebar: toggleSidebar,
    search: openSearch,
    'latest-report': () => downloadReport(data.reports.filter(entry => entry.status === 'Available')
      .sort((a, b) => b.released.localeCompare(a.released))[0]),
    'calendar-prev': () => shiftMonth(-1),
    'calendar-next': () => shiftMonth(1),
    'calendar-today': () => {
      visibleMonth = fromDate(today);
      selectedDay = today;
      renderCalendar();
      renderAgenda();
    },
    'select-calendar': (key, trigger) => {
      selectedDay = key;
      for (const button of all('.patient-calendar-day')) button.setAttribute('aria-pressed', String(button === trigger));
      renderAgenda();
    },
    appointment: key => openRelated('appointments', key),
    'reschedule-appointment': key => changeRequest('appointment', key, false),
    'cancel-appointment': key => changeRequest('appointment', key, true),
    diagnostic: openDiagnostic,
    'book-test': bookTest,
    'toggle-test': (key, trigger) => {
      const existed = selectedTests.delete(key);
      if (!existed) selectedTests.add(key);
      renderTests();
      if (dialog.open && dialog.contains(trigger)) {
        focusAfterDialog = find('[data-patient-action="toggle-test"][data-key="' + key + '"]');
        dialog.close();
      } else restoreAction('toggle-test', key, find('#patient-tests-heading'));
      announce(existed ? 'Test removed from selection.' : 'Test added to selection.');
    },
    'review-tests': reviewTests,
    'clear-tests': () => {
      selectedTests.clear();
      renderTests();
      filters.get('tests').elements.query.focus();
      announce('Test selection cleared.');
    },
    compare: comparePackages,
    'book-package': bookPackage,
    'clear-package': () => {
      selectedPackage = '';
      renderPackages();
      const fallback = find('[data-patient-action="compare"]');
      if (dialog.open) {
        focusAfterDialog = fallback;
        dialog.close();
      } else fallback.focus();
      announce('Package selection cleared.');
    },
    report: key => openRelated('reports', key),
    'report-pdf': key => downloadReport(data.reports.find(entry => entry.id === key)),
    'collection-select': key => {
      openRelated('collection', key);
      find('[data-patient-collection-detail]').scrollIntoView({ block: 'nearest' });
    },
    'reschedule-collection': key => changeRequest('collection', key, false),
    'cancel-collection': key => changeRequest('collection', key, true),
    invoice: key => openRelated('payments', key),
    'invoice-pdf': key => downloadInvoice(data.payments.find(entry => entry.id === key)),
    'export-payments': exportPayments,
    'export-chart': key => exportChart(charts.get(key)),
    'toggle-series': key => {
      const [id, index] = key.split(':');
      const state = charts.get(id);
      const visible = state.hidden.delete(Number(index));
      if (!visible) state.hidden.add(Number(index));
      updateChart(state, chartPalette());
      restoreAction('toggle-series', key);
    },
    'notice-all': (key, trigger) => updateNotice(trigger.dataset.patientAction, key),
    'notice-read': (key, trigger) => updateNotice(trigger.dataset.patientAction, key),
    'notice-delete': (key, trigger) => updateNotice(trigger.dataset.patientAction, key),
    'chat-select': key => openConversation(key),
    'chat-back': () => {
      messenger.removeAttribute('data-chat-open');
      restoreAction('chat-select', currentChat.id, find('[data-patient-chat-search]'));
    },
    'chat-info': () => showDialog('About this conversation', '<h3>' + esc(currentChat.title) +
      '</h3><p>This support desk uses scripted responses for the demo. Enter fictional messages only.</p>'),
    emoji: () => showDialog('Choose an emoji', '<div class="patient-actions">' +
      [['🙂', 'Smile'], ['👋', 'Wave'], ['👍', 'Thumbs up'], ['✅', 'Check mark']].map(([emoji, label]) =>
        action(emoji, 'insert-emoji', emoji, 'secondary', ' aria-label="' + label + '"')).join('') + '</div>'),
    'insert-emoji': key => {
      const start = messageInput.selectionStart;
      const end = messageInput.selectionEnd;
      if (messageInput.value.length - (end - start) + key.length <= messageInput.maxLength) {
        messageInput.setRangeText(key, start, end, 'end');
        currentChat.draft = messageInput.value;
        messageInput.setCustomValidity('');
      }
      focusAfterDialog = messageInput;
      dialog.close();
    },
    attachment: () => showDialog('Add a demo attachment', '<p>Attach the portal’s built-in sample PDF to try the demo flow.</p>' +
      cellActions(action('Attach sample report PDF', 'attach-sample', '', 'primary'))),
    'attach-sample': () => {
      currentChat.attachment = true;
      messageInput.setCustomValidity('');
      syncAttachment();
      focusAfterDialog = messageInput;
      dialog.close();
    },
    'remove-attachment': () => {
      currentChat.attachment = false;
      syncAttachment();
      messageInput.focus();
    },
    'edit-profile': () => {
      find('[data-patient-profile-status]').textContent = '';
      editProfile(true);
    },
    'cancel-profile': () => {
      editProfile(false);
      find('[data-patient-profile-status]').textContent = 'Profile editing cancelled.';
    },
    'close-dialog': () => dialog.close()
  };

  function shiftMonth(offset) {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1, 12);
    if (selectedDay.slice(0, 7) !== localDate(visibleMonth).slice(0, 7)) selectedDay = localDate(visibleMonth);
    renderCalendar();
    renderAgenda();
  }

  function handleClick(event) {
    const trigger = event.target.closest('[data-patient-action], [data-patient-view], [data-patient-popover]');
    if (!trigger || !shell.contains(trigger)) return;
    if (trigger.dataset.patientView) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      navigate(trigger.dataset.patientView, trigger.dataset.key);
    } else if (trigger.dataset.patientPopover) {
      const name = trigger.dataset.patientPopover;
      syncPopover(popover === name ? '' : name);
    } else {
      actions[trigger.dataset.patientAction]?.(trigger.dataset.key, trigger);
    }
  }

  function handleInput(event) {
    const control = event.target;
    const form = control.closest('[data-patient-filters]');
    if (form) refreshFiltered(form.dataset.patientFilters);
    if (control.matches('[data-patient-global-query]')) renderSearch();
    if (control.matches('[data-patient-chat-search]')) renderChatList();
    if (control === messageInput) currentChat.draft = control.value;
    if (control.matches('[data-patient-profile-form] input, #patient-message')) control.setCustomValidity('');
  }

  function handleChange(event) {
    const control = event.target;
    if (control.matches('[data-patient-chart-range]')) {
      chartRange = Number(control.value);
      refreshCharts();
    }
    if (control.matches('[data-patient-theme]') && control.value !== root.dataset.theme) find('[data-theme-toggle]').click();
    if (control.matches('[data-patient-direction]') && control.value !== root.dir) find('[data-direction-toggle]').click();
    if (control.matches('[data-patient-preferences] input')) {
      appearance.reminders[control.name] = control.checked;
      renderNotices();
      announce('Demo reminder preference updated.');
    }
    if (control.matches('[data-patient-account-form] select')) {
      data.profile[control.name] = control.value;
      const profileField = find('[data-patient-profile-form]').elements.namedItem(control.name);
      if (profileField) profileField.value = control.value;
      announce('Demo account preference updated.');
    }
  }

  function handleSubmit(event) {
    const form = event.target;
    if (form.method === 'dialog') return;
    event.preventDefault();
    if (form === composer) sendMessage();
    if (form.matches('[data-patient-change-request]')) saveRequest(form);
    if (form.matches('[data-patient-profile-form]')) {
      const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
      const required = ['name', 'address', 'city', 'state'].find(key => !values[key]);
      if (required) {
        const control = form.elements.namedItem(required);
        control.setCustomValidity('Enter a fictional value for this field.');
        control.reportValidity();
        return;
      }
      Object.assign(data.profile, values);
      updateIdentity();
      editProfile(false);
      find('[data-patient-profile-status]').textContent = 'Demo profile saved for this session.';
    }
  }

  function handleKeyboard(event) {
    if (event.key === 'Escape' && !dialog.open) {
      if (popover) syncPopover('', true);
      else if (shell.hasAttribute('data-drawer-open')) toggleSidebar();
    }
    if (event.key === 'Tab' && shell.hasAttribute('data-drawer-open')) {
      const focusable = all('a[href], button', sidebar).filter(element => !element.disabled);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  const navTooltip = document.createElement('span');
  navTooltip.className = 'patient-nav-tooltip';
  navTooltip.hidden = true;
  navTooltip.setAttribute('aria-hidden', 'true');
  shell.append(navTooltip);
  function syncNavTooltip() {
    const link = document.activeElement;
    if (mobile.matches || !shell.hasAttribute('data-collapsed') || !link.matches('.patient-nav a')) {
      navTooltip.hidden = true;
      return;
    }
    const rect = link.getBoundingClientRect();
    navTooltip.textContent = link.title;
    navTooltip.style.insetBlockStart = Math.max(8, rect.top) + 'px';
    navTooltip.style.insetInlineStart = (root.dir === 'rtl' ? window.innerWidth - rect.left : rect.right) + 14 + 'px';
    navTooltip.hidden = false;
  }
  sidebar.addEventListener('focusin', syncNavTooltip);
  sidebar.addEventListener('focusout', () => { navTooltip.hidden = true; });
  sidebar.querySelector('.patient-nav').addEventListener('scroll', syncNavTooltip);

  shell.addEventListener('click', handleClick);
  shell.addEventListener('input', handleInput);
  shell.addEventListener('change', handleChange);
  shell.addEventListener('submit', handleSubmit);
  shell.addEventListener('reset', event => {
    const kind = event.target.dataset.patientFilters;
    if (kind) setTimeout(() => refreshFiltered(kind), 0);
  });
  document.addEventListener('click', event => {
    if (popover && !event.target.closest('.patient-popover-anchor')) syncPopover();
  });
  document.addEventListener('focusin', event => {
    if (popover && !event.target.closest('.patient-popover-anchor')) syncPopover();
  });
  document.addEventListener('keydown', handleKeyboard);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-patient-drawer');
    const fallback = find('h2[tabindex="-1"]', modules.get(currentView));
    const target = [focusAfterDialog, dialogTrigger, fallback].find(element => element?.isConnected && !element.closest('[hidden]'));
    target?.focus({ preventScroll: true });
    dialogTrigger = null;
    focusAfterDialog = null;
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#main-content') return;
    const view = viewFromUrl();
    if (view !== currentView) navigate(view, '', false);
  });
  mobile.addEventListener('change', () => syncSidebar());
  new MutationObserver(() => {
    syncAppearance();
    refreshCharts();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'dir'] });

  setupTables();
  setupCharts();
  find('[data-patient-test-categories]').innerHTML = options([['', 'All categories'], ...catalogue.categories]);
  find('[data-patient-notice-categories]').innerHTML = options([['', 'All categories'],
    ...Object.entries(noticeTopics).map(([key, [title]]) => [key, title])]);
  const date = find('[data-patient-today]');
  date.dateTime = today;
  date.textContent = fullDate.format(now);
  find('[data-patient-reference]').textContent = data.profile.id;
  updateIdentity();
  loadProfile();
  syncChatCounts();
  renderNotices();
  syncAppearance();
  navigate(viewFromUrl(), '', false, false);
})();
