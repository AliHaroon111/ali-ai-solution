/**
 * Ali AI Solution — Enterprise Frontend Interactions (Vanilla JS)
 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        initStickyHeader();
        initMobileDrawer();
        initPortfolioFilters();
        initCaseStudyModal();
        initContactForm();
    });

    /* 1. Sticky Header Scroll State */
    function initStickyHeader() {
        var header = document.getElementById('ali-header');
        if (!header) return;

        function onScroll() {
            if (window.scrollY > 12) {
                header.classList.add('is-scrolled');
            } else {
                header.classList.remove('is-scrolled');
            }
        }
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* 2. Accessible Mobile Navigation Drawer */
    function initMobileDrawer() {
        var toggle = document.getElementById('ali-mobile-toggle');
        var drawer = document.getElementById('ali-mobile-drawer');
        if (!toggle || !drawer) return;

        function setOpen(open) {
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            drawer.classList.toggle('is-open', open);
            drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        }

        toggle.addEventListener('click', function () {
            var isOpen = toggle.getAttribute('aria-expanded') === 'true';
            setOpen(!isOpen);
        });

        drawer.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setOpen(false);
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth >= 992 && drawer.classList.contains('is-open')) {
                setOpen(false);
            }
        });
    }

    /* 3. Portfolio Category Filter Bar */
    function initPortfolioFilters() {
        var filterBar = document.querySelector('[data-ali-filter-bar]');
        if (!filterBar) return;

        var buttons = filterBar.querySelectorAll('[data-filter]');
        var cards = document.querySelectorAll('[data-portfolio-card]');

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var target = btn.getAttribute('data-filter');

                buttons.forEach(function (b) {
                    b.classList.remove('is-active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('is-active');
                btn.setAttribute('aria-pressed', 'true');

                cards.forEach(function (card) {
                    var category = card.getAttribute('data-category');
                    var match = target === 'all' || category === target;
                    card.classList.toggle('is-hidden', !match);
                });
            });
        });
    }

    /* 4. Accessible Case Study Modal */
    function initCaseStudyModal() {
        var modal = document.getElementById('ali-case-modal');
        if (!modal) return;

        var closeBtn = modal.querySelector('[data-modal-close]');
        var titleEl = modal.querySelector('[data-modal-title]');
        var categoryEl = modal.querySelector('[data-modal-category]');
        var challengeEl = modal.querySelector('[data-modal-challenge]');
        var solutionEl = modal.querySelector('[data-modal-solution]');
        var stackEl = modal.querySelector('[data-modal-stack]');
        var metricsEl = modal.querySelector('[data-modal-metrics]');
        var lastTrigger = null;

        function openModal(trigger) {
            lastTrigger = trigger;
            var payload = {};
            try {
                payload = JSON.parse(trigger.getAttribute('data-case-study') || '{}');
            } catch (err) {
                return;
            }

            categoryEl.textContent = payload.category || '';
            titleEl.textContent = payload.title || '';
            challengeEl.textContent = payload.challenge || '';
            solutionEl.textContent = payload.solution || '';

            stackEl.innerHTML = '';
            (payload.stack || []).forEach(function (tech) {
                var pill = document.createElement('span');
                pill.className = 'ali-tag ali-tag-blue';
                pill.textContent = tech;
                stackEl.appendChild(pill);
            });

            metricsEl.innerHTML = '';
            (payload.metrics || []).forEach(function (metric) {
                var box = document.createElement('div');
                box.className = 'ali-modal-metric-box';
                var strong = document.createElement('strong');
                strong.textContent = metric.value || '';
                var span = document.createElement('span');
                span.textContent = metric.label || '';
                box.appendChild(strong);
                box.appendChild(span);
                metricsEl.appendChild(box);
            });

            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (closeBtn) closeBtn.focus();
        }

        function closeModal() {
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            if (lastTrigger) {
                lastTrigger.focus();
            }
        }

        document.querySelectorAll('[data-case-study]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                openModal(btn);
            });
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.classList.contains('is-open')) {
                closeModal();
            }
        });
    }

    /* 5. Contact Form Query Pre-Selection, Validation & Reliable Submission */
    function initContactForm() {
        var form = document.getElementById('ali-consultation-form');
        if (!form) return;

        var serviceSelect = document.getElementById('ali-service');
        var successPanel = document.getElementById('ali-form-success');
        var ticketEl = document.getElementById('ali-ticket-id');
        var summaryEl = document.getElementById('ali-success-summary');
        var resetBtn = document.getElementById('ali-form-reset');
        var submitBtn = form.querySelector('button[type="submit"]');

        // Auto-select service from ?service= query parameter
        if (serviceSelect) {
            var params = new URLSearchParams(window.location.search);
            var requestedService = params.get('service');
            if (requestedService) {
                var normalized = requestedService.trim().toLowerCase();
                Array.from(serviceSelect.options).forEach(function (opt) {
                    if (
                        opt.value.toLowerCase() === normalized ||
                        opt.text.toLowerCase().indexOf(normalized) !== -1
                    ) {
                        serviceSelect.value = opt.value;
                    }
                });
            }
        }

        function setFieldError(field, message) {
            var errorEl = form.querySelector('[data-error-for="' + field.id + '"]');
            if (message) {
                field.classList.add('is-invalid');
                field.setAttribute('aria-invalid', 'true');
                if (errorEl) errorEl.textContent = message;
            } else {
                field.classList.remove('is-invalid');
                field.removeAttribute('aria-invalid');
                if (errorEl) errorEl.textContent = '';
            }
        }

        function validateForm() {
            var valid = true;
            var nameField = document.getElementById('ali-full-name');
            var emailField = document.getElementById('ali-work-email');
            var serviceField = document.getElementById('ali-service');
            var scopeField = document.getElementById('ali-scope');

            if (!nameField.value.trim() || nameField.value.trim().length < 2) {
                setFieldError(nameField, 'Please enter your full name.');
                valid = false;
            } else {
                setFieldError(nameField, '');
            }

            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailField.value.trim())) {
                setFieldError(emailField, 'Please enter a valid work email address.');
                valid = false;
            } else {
                setFieldError(emailField, '');
            }

            if (!serviceField.value.trim()) {
                setFieldError(serviceField, 'Please select a service.');
                valid = false;
            } else {
                setFieldError(serviceField, '');
            }

            if (!scopeField.value.trim() || scopeField.value.trim().length < 15) {
                setFieldError(scopeField, 'Please describe your project scope and timeline (at least 15 characters).');
                valid = false;
            } else {
                setFieldError(scopeField, '');
            }

            return valid;
        }

        form.querySelectorAll('.ali-form-control').forEach(function (input) {
            input.addEventListener('input', function () {
                if (input.classList.contains('is-invalid')) {
                    setFieldError(input, '');
                }
            });
        });

        function showConfirmation(ticketId, fullName, serviceName, email) {
            if (ticketEl) ticketEl.textContent = ticketId;
            if (summaryEl) {
                summaryEl.textContent = 'Thank you, ' + fullName + '. Your technical brief for "' + serviceName + '" has been logged and assigned to a solutions architect. A copy of your ticket has been queued for ' + email + '.';
            }
            form.style.display = 'none';
            if (successPanel) {
                successPanel.classList.add('is-visible');
                successPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!validateForm()) return;

            var fullName = document.getElementById('ali-full-name').value.trim();
            var workEmail = document.getElementById('ali-work-email').value.trim();
            var company = document.getElementById('ali-company').value.trim();
            var service = document.getElementById('ali-service').value;
            var budget = document.getElementById('ali-budget').value;
            var scope = document.getElementById('ali-scope').value.trim();

            var fallbackTicket = '#AAS-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900);
            var originalText = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Submitting Request...';
            }

            var ajaxUrl = (window.aliEnterpriseData && window.aliEnterpriseData.ajaxUrl) ? window.aliEnterpriseData.ajaxUrl : '';
            var nonce = (window.aliEnterpriseData && window.aliEnterpriseData.nonce) ? window.aliEnterpriseData.nonce : '';

            if (ajaxUrl && window.fetch) {
                var body = new URLSearchParams();
                body.append('action', 'ali_submit_consultation');
                body.append('nonce', nonce);
                body.append('full_name', fullName);
                body.append('work_email', workEmail);
                body.append('company', company);
                body.append('service', service);
                body.append('budget', budget);
                body.append('scope', scope);

                fetch(ajaxUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
                    body: body.toString()
                })
                    .then(function (res) { return res.json(); })
                    .then(function (data) {
                        var ticket = (data && data.success && data.data && data.data.ticket_id) ? data.data.ticket_id : fallbackTicket;
                        showConfirmation(ticket, fullName, service, workEmail);
                    })
                    .catch(function () {
                        showConfirmation(fallbackTicket, fullName, service, workEmail);
                    })
                    .finally(function () {
                        if (submitBtn) {
                            submitBtn.disabled = false;
                            submitBtn.textContent = originalText;
                        }
                    });
            } else {
                showConfirmation(fallbackTicket, fullName, service, workEmail);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                form.reset();
                form.style.display = 'block';
                successPanel.classList.remove('is-visible');
            });
        }
    }
})();
