(() => {
  const STORAGE_KEY = 'my_100_arcade_v1';
  const AVATARS = ['🕹️', '🎮', '🚀', '🤖', '👾', '⚡', '🔥', '👑', '🐉', '🦁', '🎯', '🧠', '💎', '🌟', '🛸', '🏆', '🎲', '🧩', '🦊', '🐼'];
  const DEFAULT_PROFILE = {
    title: 'أهلاً بك في صالتي للألعاب',
    bio: 'مساحتك الخاصة للألعاب. نبدأ الآن بتجهيز الواجهة الرئيسية، ثم نضيف الألعاب واحدة تلو الأخرى.',
    avatar: '🕹️'
  };
  const LEGACY_DEFAULT_BIO = 'مجموعتي الخاصة من 100 لعبة أركيد وألغاز وتحديات ذكاء وسرعة — جاهزة للعب فوراً بدون تحميل!';
  const $ = (id) => document.getElementById(id);
  let toastTimer;
  let selectedAvatar = DEFAULT_PROFILE.avatar;
  let profile = loadProfile();

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const savedProfile = saved && typeof saved === 'object' ? saved.profile : null;
      const loadedProfile = { ...DEFAULT_PROFILE, ...(savedProfile || {}) };
      if (loadedProfile.bio === LEGACY_DEFAULT_BIO) loadedProfile.bio = DEFAULT_PROFILE.bio;
      return loadedProfile;
    } catch (error) {
      console.error('تعذر تحميل تخصيص الصفحة:', error);
      return { ...DEFAULT_PROFILE };
    }
  }

  function saveProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const existingState = saved && typeof saved === 'object' ? saved : {};
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existingState, profile }));
      return true;
    } catch (error) {
      console.error('تعذر حفظ تخصيص الصفحة:', error);
      showToast('تعذر حفظ التغييرات على هذا الجهاز.');
      return false;
    }
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
  }

  function renderProfile() {
    $('profileTitle').textContent = profile.title;
    $('profileBio').textContent = profile.bio;
    $('profileAvatar').textContent = profile.avatar;
    $('footerOwner').textContent = profile.title;
  }

  function openProfileModal() {
    selectedAvatar = profile.avatar;
    $('inpProfileTitle').value = profile.title;
    $('inpProfileBio').value = profile.bio;

    const picker = $('avatarPicker');
    picker.innerHTML = '';
    AVATARS.forEach((avatar) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'avatar-opt' + (avatar === selectedAvatar ? ' selected' : '');
      button.textContent = avatar;
      button.setAttribute('aria-label', `اختيار ${avatar}`);
      button.setAttribute('aria-pressed', String(avatar === selectedAvatar));
      button.onclick = () => {
        selectedAvatar = avatar;
        picker.querySelectorAll('.avatar-opt').forEach((option) => {
          option.classList.remove('selected');
          option.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('selected');
        button.setAttribute('aria-pressed', 'true');
      };
      picker.appendChild(button);
    });

    $('profileModal').classList.remove('hidden');
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderProfile();
    $('btnEditProfile').addEventListener('click', openProfileModal);
    $('btnSaveProfile').addEventListener('click', () => {
      profile = {
        title: $('inpProfileTitle').value.trim() || DEFAULT_PROFILE.title,
        bio: $('inpProfileBio').value.trim() || DEFAULT_PROFILE.bio,
        avatar: selectedAvatar
      };
      if (!saveProfile()) return;
      renderProfile();
      $('profileModal').classList.add('hidden');
      showToast('تم حفظ تخصيص صفحتك.');
    });

    document.querySelectorAll('[data-close]').forEach((button) => {
      button.addEventListener('click', () => $(button.dataset.close).classList.add('hidden'));
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') $('profileModal').classList.add('hidden');
    });
  });
})();
