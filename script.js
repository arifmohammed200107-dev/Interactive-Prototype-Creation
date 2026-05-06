const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main section[id]');
const shopNowBtn = document.querySelector('.hero-actions .btn-primary');
const learnMoreBtn = document.querySelector('.hero-actions .btn-secondary');
const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
const cartCountElement = document.getElementById('cart-count');
const signInBtn = document.getElementById('sign-in-btn');
const loginModal = document.getElementById('login-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const loginForm = document.getElementById('login-form');
const toastContainer = document.getElementById('toast-container');
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.getElementById('main-nav-links');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CART_STORAGE_KEY = 'novacart-cart-count';

let cartCount = Number.parseInt(cartCountElement?.textContent || '0', 10);
let previousFocusedElement = null;

const saveCartCount = () => {
  window.localStorage.setItem(CART_STORAGE_KEY, String(cartCount));
};

const loadCartCount = () => {
  const storedValue = window.localStorage.getItem(CART_STORAGE_KEY);
  const parsedValue = Number.parseInt(storedValue || '', 10);

  if (!Number.isNaN(parsedValue) && parsedValue >= 0) {
    cartCount = parsedValue;
    cartCountElement.textContent = String(cartCount);
  }
};

const pulseCartButton = () => {
  const cartButton = document.querySelector('.cart-btn');
  if (!cartButton) {
    return;
  }

  cartButton.classList.remove('pulse');
  requestAnimationFrame(() => cartButton.classList.add('pulse'));
  setTimeout(() => cartButton.classList.remove('pulse'), 420);
};

const setButtonLoading = (button, loadingText) => {
  button.dataset.originalText = button.textContent;
  button.textContent = loadingText;
  button.disabled = true;
  button.classList.add('is-loading');
};

const restoreButton = (button, successText) => {
  const originalText = button.dataset.originalText || button.textContent;
  button.textContent = successText;
  button.classList.remove('is-loading');
  button.classList.add('is-success');

  setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove('is-success');
    button.disabled = false;
  }, 900);
};

const scrollToSection = (sectionId) => {
  const target = document.querySelector(sectionId);
  if (!target) {
    return;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
};

const updateActiveNav = () => {
  const scrollPosition = window.scrollY + 130;

  sections.forEach((section) => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const isActive = scrollPosition >= top && scrollPosition < top + height;
    const navLink = document.querySelector(`.nav-link[href="#${section.id}"]`);

    if (!navLink) {
      return;
    }

    if (isActive) {
      navLinks.forEach((link) => link.removeAttribute('aria-current'));
      navLink.setAttribute('aria-current', 'page');
    }
  });
};

const showToast = (message, type = 'success') => {
  if (!toastContainer) {
    return;
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 250);
  }, 2200);
};

const openModal = () => {
  if (!loginModal) {
    return;
  }

  previousFocusedElement = document.activeElement;
  loginModal.classList.add('open');
  loginModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  const firstField = loginModal.querySelector('input');
  if (firstField) {
    firstField.focus();
  }
};

const closeModal = () => {
  if (!loginModal) {
    return;
  }

  loginModal.classList.remove('open');
  loginModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  if (previousFocusedElement instanceof HTMLElement) {
    previousFocusedElement.focus();
  }
};

const validateForm = () => {
  const name = contactForm.querySelector('#name');
  const email = contactForm.querySelector('#email');
  const message = contactForm.querySelector('#message');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let isValid = true;

  [name, email, message].forEach((field) => field.classList.remove('is-invalid'));
  formMessage.textContent = '';
  formMessage.className = 'form-message';

  if (!name.value.trim()) {
    name.classList.add('is-invalid');
    isValid = false;
  }

  if (!emailRegex.test(email.value.trim())) {
    email.classList.add('is-invalid');
    isValid = false;
  }

  if (message.value.trim().length < 10) {
    message.classList.add('is-invalid');
    isValid = false;
  }

  if (!isValid) {
    formMessage.textContent = 'Please complete all fields correctly before submitting.';
    formMessage.classList.add('error');
  }

  return isValid;
};

const closeMobileMenu = () => {
  if (!mainNav.classList.contains('open')) {
    return;
  }

  mainNav.classList.remove('open');
  menuToggle.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
};

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const sectionId = link.getAttribute('href');
    scrollToSection(sectionId);
    closeMobileMenu();
  });
});

if (shopNowBtn) {
  shopNowBtn.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToSection('#products');
  });
}

if (learnMoreBtn) {
  learnMoreBtn.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToSection('#about');
  });
}

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setButtonLoading(button, 'Adding...');

    setTimeout(() => {
      cartCount += 1;
      cartCountElement.textContent = String(cartCount);
      saveCartCount();
      pulseCartButton();
      restoreButton(button, 'Added');
      showToast('Item added to cart');
    }, 360);
  });
});

if (signInBtn) {
  signInBtn.addEventListener('click', openModal);
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeModal);
}

if (loginModal) {
  loginModal.addEventListener('click', (event) => {
    if (event.target === loginModal) {
      closeModal();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMobileMenu();
  }

  if (event.key === 'Escape' && loginModal.classList.contains('open')) {
    closeModal();
  }
});

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateForm()) {
      showToast('Please fix the form errors', 'error');
      return;
    }

    formMessage.textContent = 'Message sent successfully. We will contact you soon.';
    formMessage.classList.add('success');
    showToast('Thanks! Your message was sent.');
    contactForm.reset();
  });
}

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const emailInput = loginForm.querySelector('#login-email');
    const passwordInput = loginForm.querySelector('#login-password');
    const hasValidEmail = emailInput.value.trim().includes('@');
    const hasPassword = passwordInput.value.trim().length >= 6;

    emailInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');

    if (!hasValidEmail || !hasPassword) {
      if (!hasValidEmail) {
        emailInput.classList.add('is-invalid');
      }
      if (!hasPassword) {
        passwordInput.classList.add('is-invalid');
      }
      showToast('Enter valid login credentials', 'error');
      return;
    }

    const submitButton = loginForm.querySelector('.btn');
    setButtonLoading(submitButton, 'Signing in...');

    setTimeout(() => {
      showToast('Signed in successfully');
      closeModal();
      loginForm.reset();
      restoreButton(submitButton, 'Success');
    }, 550);
  });
}

document.addEventListener('click', (event) => {
  if (!mainNav || !menuToggle) {
    return;
  }

  const clickedInsideNav = mainNav.contains(event.target);
  const clickedToggle = menuToggle.contains(event.target);

  if (!clickedInsideNav && !clickedToggle) {
    closeMobileMenu();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 767) {
    closeMobileMenu();
  }
});

const revealSections = document.querySelectorAll('.reveal-section');
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

if (prefersReducedMotion) {
  revealSections.forEach((section) => section.classList.add('is-visible'));
} else {
  revealSections.forEach((section) => revealObserver.observe(section));
}
loadCartCount();
window.addEventListener('scroll', updateActiveNav);
window.addEventListener('load', updateActiveNav);
