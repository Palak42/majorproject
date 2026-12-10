(() => {
      'use strict'

      // Fetch all the forms we want to apply custom Bootstrap validation styles to
      const forms = document.querySelectorAll('.needs-validation')

      // Loop over them and prevent submission
      Array.from(forms).forEach(form => {
            form.addEventListener('submit', event => {
                  if (!form.checkValidity()) {
                        event.preventDefault()
                        event.stopPropagation()
                  }

                  form.classList.add('was-validated')
            }, false)
      })

      const navbar = document.querySelector('.navbar');
      const updateNavbar = () => navbar?.classList.toggle('scrolled', window.scrollY > 8);
      updateNavbar();
      window.addEventListener('scroll', updateNavbar, { passive: true });

      const taxSwitch = document.getElementById('switchCheckDefault');
      taxSwitch?.addEventListener('change', () => {
            document.querySelectorAll('.tax-info').forEach((info) => {
                  info.style.display = taxSwitch.checked ? 'inline' : 'none';
            });
      });

      document.querySelectorAll('.delete-listing-form').forEach((form) => {
            form.addEventListener('submit', (event) => {
                  if (!window.confirm('Delete this listing permanently?')) {
                        event.preventDefault();
                  }
            });
      });

      document.querySelectorAll('.delete-review-form').forEach((form) => {
            form.addEventListener('submit', (event) => {
                  if (!window.confirm('Delete this review?')) {
                        event.preventDefault();
                  }
            });
      });

      document.querySelectorAll('.flash-popup').forEach((popup) => {
            window.setTimeout(() => {
                  const alert = popup.querySelector('.alert');
                  if (alert) {
                        bootstrap.Alert.getOrCreateInstance(alert).close();
                        window.setTimeout(() => popup.remove(), 350);
                  }
            }, 5000);
      });
})()