/*
  Tech Horizons - Shared Interactivity Script
  Attribution: Scroll reveal pattern inspired by MDN Intersection Observer examples:
  https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
  Attribution: Form validation approach informed by MDN Constraint Validation docs:
  https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation
*/

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    setupMobileNav();
    setupScrollReveal();
    setupArticleLightbox();
    setupContactFormEnhancements();
  });

  function setupMobileNav() {
    var navToggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("primary-nav");

    if (!navToggle || !nav) {
      return;
    }

    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open", !expanded);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupScrollReveal() {
    var revealTargets = document.querySelectorAll(
      ".section, .card, .article-card, .featured-wrap, .stat, .contact-info, .form-card, .faq-item"
    );

    if (!revealTargets.length) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach(function (el) {
        el.classList.add("reveal-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealTargets.forEach(function (el, index) {
      el.classList.add("reveal-item");
      el.style.transitionDelay = String(Math.min(index % 6, 5) * 65) + "ms";
      observer.observe(el);
    });
  }

  function setupArticleLightbox() {
    var articleImages = document.querySelectorAll(".article-card img");

    if (!articleImages.length) {
      return;
    }

    var overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Close image viewer">Close</button>' +
      '<img class="lightbox-image" src="" alt="">';

    document.body.appendChild(overlay);

    var overlayImage = overlay.querySelector(".lightbox-image");
    var closeButton = overlay.querySelector(".lightbox-close");

    articleImages.forEach(function (img) {
      img.classList.add("clickable-image");
      img.addEventListener("click", function () {
        overlayImage.src = img.src;
        overlayImage.alt = img.alt;
        overlay.classList.add("open");
        document.body.classList.add("no-scroll");
      });
    });

    closeButton.addEventListener("click", closeLightbox);
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && overlay.classList.contains("open")) {
        closeLightbox();
      }
    });

    function closeLightbox() {
      overlay.classList.remove("open");
      document.body.classList.remove("no-scroll");
      overlayImage.src = "";
      overlayImage.alt = "";
    }
  }

  function setupContactFormEnhancements() {
    var form = document.getElementById("contact-form");

    if (!form) {
      return;
    }

    var progressBar = document.getElementById("form-progress-bar");
    var progressText = document.getElementById("form-progress-text");
    var requiredFields = form.querySelectorAll("input[required], textarea[required]");
    var topicCheckboxes = form.querySelectorAll('input[name="topics"]');

    requiredFields.forEach(function (field) {
      field.addEventListener("input", function () {
        updateFieldState(field, topicCheckboxes);
        updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes);
      });

      field.addEventListener("blur", function () {
        updateFieldState(field, topicCheckboxes);
      });
    });

    topicCheckboxes.forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes);
      });
    });

    form.addEventListener("submit", function (event) {
      var passwordsMatch = validatePasswords(form);
      var hasTopic = hasSelectedTopic(topicCheckboxes);

      updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes);

      if (!form.checkValidity() || !passwordsMatch || !hasTopic) {
        event.preventDefault();
        form.classList.add("show-validation");

        if (!hasTopic) {
          topicCheckboxes.forEach(function (checkbox) {
            checkbox.closest("label").classList.add("field-invalid");
          });
        }

        return;
      }

      event.preventDefault();
      alert("Thanks for subscribing. Your form passed all validation checks.");
      form.reset();
      form.classList.remove("show-validation");
      updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes);
    });

    updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes);
  }

  function validatePasswords(form) {
    var password = form.querySelector("#password");
    var confirm = form.querySelector("#confirm-password");

    if (!password || !confirm) {
      return true;
    }

    var matches = password.value.trim() !== "" && password.value === confirm.value;

    if (confirm.value.length > 0) {
      confirm.setCustomValidity(matches ? "" : "Passwords do not match");
      confirm.classList.toggle("is-valid", matches);
      confirm.classList.toggle("is-invalid", !matches);
    } else {
      confirm.setCustomValidity("");
      confirm.classList.remove("is-valid", "is-invalid");
    }

    return matches;
  }

  function updateFieldState(field, topicCheckboxes) {
    if (field.type === "radio") {
      return;
    }

    if (field.validity.valid && field.value.trim() !== "") {
      field.classList.add("is-valid");
      field.classList.remove("is-invalid");
    } else if (field.value.trim() !== "") {
      field.classList.add("is-invalid");
      field.classList.remove("is-valid");
    } else {
      field.classList.remove("is-valid", "is-invalid");
    }

    if (field.id === "password" || field.id === "confirm-password") {
      validatePasswords(field.form);
    }

    if (hasSelectedTopic(topicCheckboxes)) {
      topicCheckboxes.forEach(function (checkbox) {
        checkbox.closest("label").classList.remove("field-invalid");
      });
    }
  }

  function hasSelectedTopic(topicCheckboxes) {
    return Array.from(topicCheckboxes).some(function (checkbox) {
      return checkbox.checked;
    });
  }

  function updateProgress(form, progressBar, progressText, requiredFields, topicCheckboxes) {
    var checks = [];

    requiredFields.forEach(function (field) {
      if (field.type === "radio") {
        if (!checks.some(function (item) { return item.name === field.name; })) {
          checks.push({
            name: field.name,
            valid: !!form.querySelector('input[name="' + field.name + '"]:checked')
          });
        }
      } else if (field.type === "checkbox" && field.name === "agree_terms") {
        checks.push({ name: field.name, valid: field.checked });
      } else {
        checks.push({ name: field.name, valid: field.validity.valid && field.value.trim() !== "" });
      }
    });

    checks.push({ name: "topics", valid: hasSelectedTopic(topicCheckboxes) });

    var completed = checks.filter(function (item) { return item.valid; }).length;
    var percentage = Math.round((completed / checks.length) * 100);

    if (progressBar) {
      progressBar.style.width = percentage + "%";
    }

    if (progressText) {
      progressText.textContent = "Form completion: " + percentage + "%";
    }
  }
})();
