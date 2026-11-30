(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('curtle-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('curtle-theme', next);
  });

  // Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  menuToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Screenshots Showcase Switcher
  const shots = {
    home: {
      src: 'assets/screenshots/home.png',
      alt: 'Curtle Launcher Home Screen',
      title: 'fragment_launcher.xml · Home & Quick Launch',
      desc: 'Left navigation rail, full-bleed artwork, active instance selector, and Terracotta shortcut.',
    },
    mods: {
      src: 'assets/screenshots/mods.png',
      alt: 'Curtle Launcher Mods & Shaders Browser',
      title: 'fragment_download_resource.xml · Mods & Shaders',
      desc: 'Browse Modrinth & CurseForge mods, modpacks, shaders, and resource packs by loader and version.',
    },
    video: {
      src: 'assets/screenshots/video.png',
      alt: 'Curtle Launcher Video & Renderer Settings',
      title: 'settings_fragment_video.xml · Video & Renderers',
      desc: 'Configure MobileGlues, OpenGL/Vulkan backend, shader caching, JNI batching, and resolution scale.',
    },
    terracotta: {
      src: 'assets/screenshots/terracotta.png',
      alt: 'Curtle Launcher Terracotta Multiplayer',
      title: 'fragment_terracotta.xml · Terracotta LAN',
      desc: 'Host or join Minecraft LAN worlds over EasyTier P2P mesh directly from the launcher.',
    },
  };

  const shotButtons = document.querySelectorAll('.shot-tabs .filter-btn');
  const shotImage = document.getElementById('shotImage');
  const shotTitle = document.getElementById('shotTitle');
  const shotDesc = document.getElementById('shotDesc');

  shotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-shot');
      const data = shots[key];
      if (!data || !shotImage) return;

      shotButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      shotImage.src = data.src;
      shotImage.alt = data.alt;
      if (shotTitle) shotTitle.textContent = data.title;
      if (shotDesc) shotDesc.textContent = data.desc;
    });
  });

  // Renderer Filter
  const filterButtons = document.querySelectorAll('#renderers .filter-tabs .filter-btn');
  const rendererRows = document.querySelectorAll('.renderer-row');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      rendererRows.forEach((row) => {
        const cat = row.getAttribute('data-category');
        const hidden = filter !== 'all' && cat !== filter;
        row.classList.toggle('hidden', hidden);
        if (!hidden) {
          row.classList.add('is-visible');
        }
      });
    });
  });

  // Interactive "Which Renderer?" Helper
  let selectedGpu = 'adreno';
  let selectedGoal = 'shaders';

  const recommendations = {
    'adreno-shaders': {
      rec: 'MobileGlues · OpenJDK 21',
      reason: 'Best balance of Sodium/Iris shader compatibility and modern OpenGL ES performance.',
    },
    'adreno-fps': {
      rec: 'Freedreno / Turnip · OpenJDK 21',
      reason: 'Hardware-accelerated Vulkan/Mesa3D path on Snapdragon Adreno GPUs for high frame rates.',
    },
    'adreno-modpacks': {
      rec: 'LTW Renderer · OpenJDK 17 / 21',
      reason: 'Broad modpack compatibility with real EGL support across Forge, NeoForge, and Fabric.',
    },
    'mali-shaders': {
      rec: 'MobileGlues · OpenJDK 21',
      reason: 'Reliable OpenGL ES translation for modern Minecraft and shader packs on Mali/Dimensity.',
    },
    'mali-fps': {
      rec: 'HolyGL4ES · OpenJDK 17 / 21',
      reason: 'Fast GL4ES pipeline with JNI batching and native object pooling for lightweight setups.',
    },
    'mali-modpacks': {
      rec: 'LTW Renderer · OpenJDK 17 / 21',
      reason: 'Stable compatibility layer for heavy modpacks and older Minecraft versions.',
    },
  };

  function updateHelper() {
    const item = recommendations[`${selectedGpu}-${selectedGoal}`];
    const recEl = document.getElementById('helperRec');
    const reasonEl = document.getElementById('helperReason');
    if (item && recEl && reasonEl) {
      recEl.textContent = item.rec;
      reasonEl.textContent = item.reason;
    }
  }

  document.querySelectorAll('#gpuPills .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#gpuPills .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedGpu = btn.getAttribute('data-gpu') || 'adreno';
      updateHelper();
    });
  });

  document.querySelectorAll('#goalPills .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#goalPills .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedGoal = btn.getAttribute('data-goal') || 'shaders';
      updateHelper();
    });
  });

  // Copy git clone command
  const copyCloneBtn = document.getElementById('copyCloneBtn');
  const cloneText = document.getElementById('cloneText');
  copyCloneBtn?.addEventListener('click', async () => {
    if (!cloneText) return;
    try {
      await navigator.clipboard.writeText(cloneText.textContent.trim());
      copyCloneBtn.textContent = 'Copied ✓';
      setTimeout(() => {
        copyCloneBtn.textContent = 'Copy';
      }, 2000);
    } catch {
      copyCloneBtn.textContent = 'Copy';
    }
  });

  // Scroll-triggered Reveal Animations (IntersectionObserver)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll(
    '.section-head, .collab-copy, .creator-link, .shot-stage, .spec-block, .renderer-header, .renderer-row, .helper-box, .release-notes-bar, .arch-card, .source-bar, .faq-item'
  );

  document.querySelectorAll('.collab-cards, .spec-grid, .renderer-table, .arch-grid, .faq-list').forEach((group) => {
    const children = group.querySelectorAll('.creator-link, .spec-block, .renderer-row, .arch-card, .faq-item');
    children.forEach((el, idx) => {
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 70, 350)}ms`);
    });
  });

  revealTargets.forEach((el) => el.classList.add('reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }

  // Scroll Progress, Hero Parallax & Active Nav Link
  const scrollProgress = document.getElementById('scrollProgress');
  const heroSection = document.querySelector('.hero');
  const heroArt = document.querySelector('.hero-art');
  const heroContent = document.querySelector('.hero-content');
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  let ticking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }

    if (!prefersReducedMotion && heroSection && heroArt && heroContent) {
      const heroH = heroSection.offsetHeight;
      if (scrollY <= heroH) {
        const progress = scrollY / heroH;
        heroArt.style.transform = `translate3d(0, ${(scrollY * 0.24).toFixed(1)}px, 0) scale(${(1 + progress * 0.05).toFixed(4)})`;
        heroContent.style.transform = `translate3d(0, ${(scrollY * 0.12).toFixed(1)}px, 0)`;
        heroContent.style.opacity = String(Math.max(0.25, 1 - progress * 0.85).toFixed(3));
      }
    }

    let currentId = '';
    const offset = 130;
    sections.forEach((sec) => {
      if (scrollY + offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navItems.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  // Fetch Latest GitHub Release + APK Sizes + Changelog
  async function loadLatestRelease() {
    const subtitle = document.getElementById('releaseSubtitle');
    const heroVerEl = document.getElementById('heroVersion');
    const releaseBadge = document.getElementById('releaseBadge');
    const releaseDate = document.getElementById('releaseDate');
    const releaseNotesText = document.getElementById('releaseNotesText');
    const archCards = document.querySelectorAll('.arch-card');

    try {
      const res = await fetch('https://api.github.com/repos/Endiq-jar/CurtleLauncher/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return;

      const data = await res.json();
      const tag = data.tag_name;
      if (tag && heroVerEl) heroVerEl.textContent = tag;
      if (tag && releaseBadge) releaseBadge.textContent = `Latest: ${tag}`;
      if (data.published_at && releaseDate) {
        releaseDate.textContent = new Date(data.published_at).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
      if (data.body && releaseNotesText) {
        const cleanBody = data.body.replace(/[#*`>]/g, '').trim().split('\n').slice(0, 2).join(' ');
        if (cleanBody) releaseNotesText.textContent = cleanBody;
      }
      if (tag && subtitle) {
        subtitle.textContent = `Latest release (${tag}) — choose your Android architecture below.`;
      }

      const assets = Array.isArray(data.assets) ? data.assets : [];
      archCards.forEach((card) => {
        const arch = card.querySelector('.arch-name')?.textContent?.trim();
        const sizeEl = card.querySelector('[data-size]');
        if (!arch) return;
        const match = assets.find((a) => a.name && a.name.toLowerCase().includes(arch.toLowerCase()) && a.name.endsWith('.apk'));
        if (match?.browser_download_url) {
          card.setAttribute('href', match.browser_download_url);
          if (sizeEl && typeof match.size === 'number') {
            sizeEl.textContent = `${(match.size / (1024 * 1024)).toFixed(1)} MB`;
          }
        } else if (data.html_url) {
          card.setAttribute('href', data.html_url);
        }
      });
    } catch {
      // Keep default fallback
    }
  }

  loadLatestRelease();
})();
