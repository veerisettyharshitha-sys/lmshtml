// Fake course data (inspired by the attached site)
const allCourses = [
  { id: 1, title: 'Machine Learning Mentor Led', category: 'Computer Science', type: 'Course' },
  { id: 2, title: 'Web Development Mentor Led', category: 'Computer Science', type: 'Course' },
  { id: 3, title: 'Cloud Computing', category: 'Computer Science', type: 'Course' },
  { id: 4, title: 'Data Structures and Algorithms', category: 'Computer Science', type: 'Course' },
  { id: 5, title: 'Digital Marketing Mentor Led', category: 'Management', type: 'Course' },
  { id: 6, title: 'Stock Marketing Mentor Led', category: 'Management', type: 'Course' },
  { id: 7, title: 'Molecular Biology', category: 'Biotechnology', type: 'Course' },
  { id: 8, title: 'Genetic Engineering', category: 'Biotechnology', type: 'Course' },
  { id: 9, title: 'Accelerex Crash Course for Power BI', category: 'Crash', type: 'Course' },
  { id: 10, title: 'LaunchEd Global Introductory Session', category: 'Other', type: 'Live event' },
  { id: 11, title: 'Schedule For Web October Batch 2025', category: 'Other', type: 'Ebook' },
];

const state = {
  user: null, // { email, role }
  filters: {
    text: '',
    category: 'all',
    type: 'all',
    sort: 'alpha'
  },
  enrollments: [] // courseIds for current user
};

// DOM
const courseGrid = document.getElementById('courseGrid');
const cardsTitle = document.getElementById('cardsTitle');
const cardsSubtitle = document.getElementById('cardsSubtitle');
const cardsCount = document.getElementById('cardsCount');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryFilter = document.getElementById('categoryFilter');
const typeFilter = document.getElementById('typeFilter');
const sortSelect = document.getElementById('sortSelect');
const sidebarCats = document.querySelectorAll('.sidebar-list li');

const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');

const authModal = document.getElementById('authModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authRole = document.getElementById('authRole');
const authSubmitBtn = document.getElementById('authSubmitBtn');

const roleSelect = document.getElementById('roleSelect');
const applyRoleBtn = document.getElementById('applyRoleBtn');
const roleHint = document.getElementById('roleHint');
const statCourses = document.getElementById('statCourses');

// Role descriptions
const roleDescriptions = {
  student: 'Browse courses and enroll to track your learning.',
  instructor: 'Create and manage courses, review and grade assignments.',
  admin: 'Manage users, courses, and platform settings.',
  contentCreator: 'Design learning content and keep courses updated.'
};

function updateStats() {
  statCourses.textContent = allCourses.length;
}

// Filtering logic
function getFilteredCourses() {
  let list = [...allCourses];
  const { text, category, type, sort } = state.filters;

  if (category !== 'all') {
    if (category === 'Crash') {
      list = list.filter(c => c.category === 'Crash');
    } else {
      list = list.filter(c => c.category === category);
    }
  }

  if (type !== 'all') {
    list = list.filter(c => c.type === type);
  }

  if (text) {
    const q = text.toLowerCase();
    list = list.filter(c => c.title.toLowerCase().includes(q));
  }

  if (sort === 'alpha') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'category') {
    list.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
  }

  return list;
}

function mapTypeToBadgeClass(type) {
  if (type === 'Course') return 'course-badge type-course';
  if (type === 'Live event') return 'course-badge type-live';
  if (type === 'Ebook') return 'course-badge type-ebook';
  return 'course-badge';
}

function renderCourses() {
  const courses = getFilteredCourses();
  courseGrid.innerHTML = '';

  courses.forEach(course => {
    const card = document.createElement('article');
    card.className = 'course-card';

    const badgeClass = mapTypeToBadgeClass(course.type);

    const enrolled = state.user && state.enrollments.includes(course.id);
    const statusText = enrolled ? 'Enrolled' : course.type === 'Live event' ? 'Live coming soon' : 'Self-paced';

    card.innerHTML = `
      <div class="course-header">
        <span class="${badgeClass}">${course.type}</span>
      </div>
      <div class="course-title">${course.title}</div>
      <div class="course-meta">${course.category}</div>
      <div class="course-actions">
        <button class="btn-enroll">${enrolled ? 'Go to course' : 'Enroll'}</button>
        <div class="status">${statusText}</div>
      </div>
    `;

    const btn = card.querySelector('.btn-enroll');
    btn.addEventListener('click', () => handleEnrollClick(course.id));

    courseGrid.appendChild(card);
  });

  cardsCount.textContent = `${courses.length} product(s)`;
}

function handleEnrollClick(courseId) {
  if (!state.user) {
    openAuthModal();
    return;
  }
  if (state.user.role !== 'student') {
    alert('Only students can enroll in courses in this demo.');
    return;
  }
  if (!state.enrollments.includes(courseId)) {
    state.enrollments.push(courseId);
  }
  renderCourses();
}

// UI updates for login
function updateAuthUI() {
  if (state.user) {
    userInfo.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    loginBtn.classList.add('hidden');
    signupBtn.classList.add('hidden');
    userInfo.textContent = `${state.user.email} (${state.user.role})`;
    roleSelect.value = state.user.role;
    updateRoleHint();
  } else {
    userInfo.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    loginBtn.classList.remove('hidden');
    signupBtn.classList.remove('hidden');
  }
}

// Modal helpers
function openAuthModal() {
  authModal.classList.remove('hidden');
}

function closeAuthModal() {
  authModal.classList.add('hidden');
}

// Event listeners: filters
searchBtn.addEventListener('click', () => {
  state.filters.text = searchInput.value.trim();
  renderCourses();
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    state.filters.text = searchInput.value.trim();
    renderCourses();
  }
});

categoryFilter.addEventListener('change', () => {
  state.filters.category = categoryFilter.value;
  cardsTitle.textContent = categoryFilter.value === 'all'
    ? 'All Courses'
    : categoryFilter.value;
  renderCourses();
});

typeFilter.addEventListener('change', () => {
  state.filters.type = typeFilter.value;
  renderCourses();
});

sortSelect.addEventListener('change', () => {
  state.filters.sort = sortSelect.value;
  renderCourses();
});

// Sidebar category clicks
sidebarCats.forEach(li => {
  li.addEventListener('click', () => {
    sidebarCats.forEach(x => x.classList.remove('active'));
    li.classList.add('active');

    const cat = li.dataset.cat;
    state.filters.category = cat === 'all' ? 'all' : cat;
    categoryFilter.value = state.filters.category === 'all' ? 'all' : state.filters.category;
    cardsTitle.textContent = cat === 'all' ? 'All Courses' : cat;
    renderCourses();
  });
});

// Auth buttons
loginBtn.addEventListener('click', openAuthModal);
signupBtn.addEventListener('click', openAuthModal);
closeModalBtn.addEventListener('click', closeAuthModal);

authSubmitBtn.addEventListener('click', () => {
  const email = authEmail.value.trim();
  const role = authRole.value;
  if (!email) {
    alert('Enter email to continue.');
    return;
  }
  state.user = { email, role };
  state.enrollments = [];
  updateAuthUI();
  closeAuthModal();
});

logoutBtn.addEventListener('click', () => {
  state.user = null;
  state.enrollments = [];
  updateAuthUI();
  renderCourses();
});

// Role panel (simulated switch)
applyRoleBtn.addEventListener('click', () => {
  const newRole = roleSelect.value;
  if (!state.user) {
    alert('Use the Login button first, then change role here.');
    return;
  }
  state.user.role = newRole;
  updateAuthUI();
});

function updateRoleHint() {
  if (!state.user) {
    roleHint.textContent = 'Not logged in. Use Login to simulate a user.';
    return;
  }
  roleHint.textContent = roleDescriptions[state.user.role] || '';
}

// Init
updateStats();
renderCourses();
updateAuthUI();
updateRoleHint();