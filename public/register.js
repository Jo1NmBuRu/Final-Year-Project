document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('registrationForm');

  form.addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission

    // Get form data
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Basic client-side validation
    if (!firstName || !lastName || !email || !password) {
      alert('All fields are required!');
      return;
    }

    // Create a user object
    const user = {
      firstName,
      lastName,
      email,
      password
    };

    // Send data to the server
    fetch('/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(user)
    })
    .then(response => {
      if (!response.ok) {
        return response.json().then(errorData => {
            // Access error message from server response if provided
            let errorMessage = errorData.message || 'An error occurred during registration.';
            console.error('Network response was not ok:', errorMessage);
            alert(errorMessage);
            throw new Error(errorMessage); // Re-throw error for consistent error handling
        });
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        // Show verification message
        alert('Registration successful! Please check your email for verification.');
        // Redirect to login page
        window.location.href = '/login.html';
      } else {
        // Handle the error gracefully, perhaps with a more specific message
        if (data.message.includes("email")) {
          alert("An error occurred while sending the verification email. Please try again later.");
        } else {
          alert(data.message);
        }
      }
    })
    .catch(error => {
      console.error('Error:', error);
      alert('An error occurred during registration.');
    });
  });
});
