/**
 * ============================================================================
 * PORTFOLIO MAIN SCRIPT
 * Handles theme toggling, mobile navigation, dynamic page rendering,
 * owner-only editing (?admin=true), scroll animations, and contact form.
 * ============================================================================
 */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'markos_portfolio_theme',
    skills: 'markos_portfolio_skills_v3',
    projects: 'markos_portfolio_projects_v3',
  };

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // Owner-only edit mode: add ?admin=true to the URL to show edit controls
  const isOwnerMode = new URLSearchParams(window.location.search).get('admin') === 'true';

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------
  let toastTimeout = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // Theme Toggle (Dark / Light Mode)
  // --------------------------------------------------------------------------
  function initTheme() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    const prefersLight =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const initialTheme = saved || (prefersLight ? 'light' : 'dark');

    applyTheme(initialTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
    }
  }

  // --------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  function initMobileNav() {
    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!menuBtn || !drawer) return;

    function setOpen(isOpen) {
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      drawer.hidden = !isOpen;
    }

    menuBtn.addEventListener('click', () => {
      const currentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!currentlyOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        menuBtn.focus();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Skills Rendering & Owner-Only Editor
  // --------------------------------------------------------------------------
  function loadSkills() {
    if (isOwnerMode) {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.skills);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (_) {}
    }
    return JSON.parse(JSON.stringify(data.skills));
  }

  let currentSkills = loadSkills();

  function saveSkills() {
    localStorage.setItem(STORAGE_KEYS.skills, JSON.stringify(currentSkills));
  }

  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;

    grid.innerHTML = currentSkills
      .map(
        (group, catIndex) => `
        <article class="skill-category-card reveal is-visible">
          <div class="skill-category-header">
            <h2 class="skill-category-title">
              <span class="skill-cat-icon" aria-hidden="true">${escapeHtml(group.icon)}</span>
              <span>${escapeHtml(group.category)}</span>
            </h2>
            <span class="skill-count">${group.items.length} ${group.items.length === 1 ? 'skill' : 'skills'}</span>
          </div>
          <div class="skill-list">
            ${group.items
              .map(
                (skill, skillIndex) => `
                <div class="skill-item">
                  <div class="skill-item-top">
                    <span class="skill-name-wrap">
                      <span class="skill-done-icon" aria-hidden="true">&#10003;</span>
                      <span class="skill-name">${escapeHtml(skill.name)}</span>
                    </span>
                    <div class="skill-meta-right">
                      ${
                        isOwnerMode
                          ? `<button type="button" class="skill-remove-btn" data-cat="${catIndex}" data-skill="${skillIndex}" aria-label="Remove ${escapeHtml(skill.name)}">Remove</button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </article>
      `
      )
      .join('');

    if (isOwnerMode) {
      grid.querySelectorAll('.skill-remove-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const catIdx = Number(btn.getAttribute('data-cat'));
          const skillIdx = Number(btn.getAttribute('data-skill'));
          const removed = currentSkills[catIdx].items.splice(skillIdx, 1);
          saveSkills();
          renderSkills();
          if (removed[0]) showToast(`Removed "${removed[0].name}".`);
        });
      });
    }
  }

  function initSkillEditor() {
    const toolbar = document.getElementById('skills-owner-toolbar');
    const toggleBtn = document.getElementById('toggle-skill-editor');
    const panel = document.getElementById('skill-editor-panel');
    const addForm = document.getElementById('add-skill-form');
    const resetBtn = document.getElementById('reset-skills-btn');
    const exportBtn = document.getElementById('export-skills-btn');

    if (!isOwnerMode || !toolbar || !toggleBtn || !panel) return;
    toolbar.hidden = false;

    toggleBtn.addEventListener('click', () => {
      const isHidden = panel.hidden;
      panel.hidden = !isHidden;
      document.body.classList.toggle('editing-skills', isHidden);
      toggleBtn.querySelector('span').textContent = isHidden ? 'Done Editing' : 'Edit Skills';
    });

    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const category = document.getElementById('skill-category-select').value;
        const name = document.getElementById('skill-name-input').value.trim();
        const level = Number(document.getElementById('skill-level-input').value);
        if (!name || Number.isNaN(level)) return;

        const targetCat = currentSkills.find((c) => c.category === category);
        if (targetCat) {
          targetCat.items.push({
            name,
            level: Math.min(100, Math.max(10, level)),
          });
          saveSkills();
          renderSkills();
          addForm.reset();
          document.getElementById('skill-level-input').value = 75;
          showToast(`Added "${name}" to ${category}.`);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentSkills = JSON.parse(JSON.stringify(data.skills));
        localStorage.removeItem(STORAGE_KEYS.skills);
        renderSkills();
        showToast('Skills reset to default.');
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(JSON.stringify(currentSkills, null, 2));
          showToast('Skills JSON copied to clipboard.');
        } catch (_) {
          showToast('Unable to access clipboard.');
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // Projects Rendering & Owner-Only Editor
  // --------------------------------------------------------------------------
  function loadProjects() {
    if (isOwnerMode) {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.projects);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (_) {}
    }
    return JSON.parse(JSON.stringify(data.projects));
  }

  let currentProjects = loadProjects();

  function saveProjects() {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(currentProjects));
  }

  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    if (currentProjects.length === 0) {
      grid.innerHTML = `<p class="section-subtitle">No projects added yet.</p>`;
      return;
    }

    grid.innerHTML = currentProjects
      .map((project, index) => {
        const tagsHtml = (project.technologies || [])
          .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
          .join('');

        const descHtml = project.description
          ? `<p class="project-desc">${escapeHtml(project.description)}</p>`
          : '';

        const links = [];
        if (project.githubUrl) {
          links.push(
            `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">GitHub</a>`
          );
        }
        if (project.liveUrl) {
          links.push(
            `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Live Demo</a>`
          );
        }

        return `
          <article class="project-card project-card-simple reveal is-visible">
            <div class="project-body">
              <div class="project-card-top">
                <h2 class="project-title">${escapeHtml(project.title)}</h2>
                ${
                  isOwnerMode
                    ? `<button type="button" class="project-remove-btn" data-index="${index}" aria-label="Remove ${escapeHtml(project.title)}">Remove</button>`
                    : ''
                }
              </div>
              ${descHtml}
              <div class="tech-tags">${tagsHtml}</div>
              ${links.length ? `<div class="project-actions">${links.join('')}</div>` : ''}
            </div>
          </article>
        `;
      })
      .join('');

    if (isOwnerMode) {
      grid.querySelectorAll('.project-remove-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-index'));
          const removed = currentProjects.splice(idx, 1);
          saveProjects();
          renderProjects();
          if (removed[0]) showToast(`Removed "${removed[0].title}".`);
        });
      });
    }
  }

  function initProjectEditor() {
    const toolbar = document.getElementById('projects-owner-toolbar');
    const toggleBtn = document.getElementById('toggle-project-editor');
    const panel = document.getElementById('project-editor-panel');
    const addForm = document.getElementById('add-project-form');
    const resetBtn = document.getElementById('reset-projects-btn');
    const exportBtn = document.getElementById('export-projects-btn');

    if (!isOwnerMode || !toolbar || !toggleBtn || !panel) return;
    toolbar.hidden = false;

    toggleBtn.addEventListener('click', () => {
      const isHidden = panel.hidden;
      panel.hidden = !isHidden;
      document.body.classList.toggle('editing-projects', isHidden);
      toggleBtn.querySelector('span').textContent = isHidden ? 'Done Editing' : 'Edit Projects';
    });

    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('project-title-input').value.trim();
        const techRaw = document.getElementById('project-tech-input').value.trim();
        const description = document.getElementById('project-desc-input').value.trim();
        const githubUrl = document.getElementById('project-github-input').value.trim();
        const liveUrl = document.getElementById('project-live-input').value.trim();

        if (!title) return;

        const technologies = techRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

        currentProjects.push({
          title,
          description,
          technologies,
          githubUrl,
          liveUrl,
        });
        saveProjects();
        renderProjects();
        addForm.reset();
        showToast(`Added "${title}".`);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentProjects = JSON.parse(JSON.stringify(data.projects));
        localStorage.removeItem(STORAGE_KEYS.projects);
        renderProjects();
        showToast('Projects reset to default.');
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(JSON.stringify(currentProjects, null, 2));
          showToast('Projects JSON copied to clipboard.');
        } catch (_) {
          showToast('Unable to access clipboard.');
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // Education Rendering
  // --------------------------------------------------------------------------
  function renderEducation() {
    const container = document.getElementById('education-container');
    if (!container) return;

    const edu = data.education;
    container.innerHTML = `
      <article class="education-card reveal is-visible">
        <div class="education-top">
          <div>
            <h2 class="education-school">${escapeHtml(edu.university)}</h2>
            <p class="education-degree">${escapeHtml(edu.degree)} &bull; ${escapeHtml(edu.location)}</p>
          </div>
          <span class="education-status">${escapeHtml(edu.status)}</span>
        </div>

        <div class="education-details-grid">
          <div class="education-block">
            <h3>Relevant Coursework</h3>
            <ul class="coursework-list">
              ${edu.coursework
                .map((course) => `<li class="coursework-item">${escapeHtml(course)}</li>`)
                .join('')}
            </ul>
          </div>

          <div class="education-block">
            <h3>Focus Areas</h3>
            <ul class="achievements-list">
              ${edu.achievements
                .map((item) => `<li>${escapeHtml(item)}</li>`)
                .join('')}
            </ul>
          </div>
        </div>
      </article>
    `;
  }

  // --------------------------------------------------------------------------
  // Experience Rendering
  // --------------------------------------------------------------------------
  function renderExperience() {
    const timeline = document.getElementById('experience-timeline');
    if (!timeline || !data.experience.enabled) return;

    timeline.innerHTML = data.experience.items
      .map(
        (item) => `
        <article class="timeline-item reveal is-visible">
          <div class="timeline-header">
            <h2 class="timeline-role">${escapeHtml(item.role)}</h2>
            <span class="timeline-period">${escapeHtml(item.period)}</span>
          </div>
          <p class="timeline-org">${escapeHtml(item.organization)} &bull; ${escapeHtml(item.category)}</p>
          <p class="timeline-desc">${escapeHtml(item.description)}</p>
        </article>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // Contact Links & Form Handling
  // --------------------------------------------------------------------------
  function renderContactLinks() {
    const list = document.getElementById('contact-links-list');
    if (!list) return;

    const c = data.contact;
    list.innerHTML = `
      <li>
        <div class="contact-link-item">
          <div>
            <span class="contact-link-label">Name</span>
            <span class="contact-link-value">${escapeHtml(c.name)}</span>
          </div>
        </div>
      </li>
      <li>
        <a href="mailto:${escapeHtml(c.email)}" class="contact-link-item">
          <div>
            <span class="contact-link-label">Email</span>
            <span class="contact-link-value">${escapeHtml(c.email)}</span>
          </div>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </li>
      <li>
        <a href="${escapeHtml(c.githubUrl)}" target="_blank" rel="noopener noreferrer" class="contact-link-item">
          <div>
            <span class="contact-link-label">GitHub</span>
            <span class="contact-link-value">${escapeHtml(c.githubDisplay)}</span>
          </div>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </li>
      <li>
        <a href="${escapeHtml(c.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="contact-link-item">
          <div>
            <span class="contact-link-label">LinkedIn</span>
            <span class="contact-link-value">${escapeHtml(c.linkedinDisplay)}</span>
          </div>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </li>
    `;
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    const statusEl = document.getElementById('form-status');
    if (!form || !statusEl) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      statusEl.classList.remove('error');

      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email || !subject || !message) {
        statusEl.textContent = 'Please complete all required fields.';
        statusEl.classList.add('error');
        return;
      }

      if (!emailRegex.test(email)) {
        statusEl.textContent = 'Please enter a valid email address.';
        statusEl.classList.add('error');
        return;
      }

      statusEl.textContent = `Thanks, ${name}! Your message has been validated. You can also email directly at ${data.contact.email}.`;
      form.reset();
      showToast('Message validated!');
    });
  }

  // --------------------------------------------------------------------------
  // Scroll Animations, Active Nav & Back-to-Top
  // --------------------------------------------------------------------------
  function initScrollFeatures() {
    const backToTop = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        if (backToTop) {
          backToTop.classList.toggle('visible', y > 300);
        }

        let currentId = '';
        sections.forEach((sec) => {
          if (sec.hidden) return;
          const top = sec.offsetTop - 130;
          if (y >= top) currentId = sec.getAttribute('id');
        });

        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
      },
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // --------------------------------------------------------------------------
  // Initialize App
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initTheme();
    initMobileNav();
    renderSkills();
    initSkillEditor();
    renderProjects();
    initProjectEditor();
    renderEducation();
    renderExperience();
    renderContactLinks();
    initContactForm();
    initScrollFeatures();
  });
})();
