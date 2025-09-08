document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('loginForm');

  form.addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission

    // Get form data
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Basic client-side validation
    if (!email || !password) {
      alert('All fields are required!');
      return;
    }

    // Create a user object
    const user = {
      email,
      password
    };

    // Send data to the server
    fetch('/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(user)
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.text();
    })
    .then(data => {
      if (data.includes('dashboard.html')) {
        // Redirect to dashboard if login is successful
        window.location.href = '/dashboard.html';
      } else {
        alert('Invalid login credentials.');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert('An error occurred during login.');
    });
  });
});
