// Contact Form JavaScript
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim()
    };
    
    // Validate form
    const errors = validateForm(formData);
    
    if (errors.length > 0) {
        showFormErrors(errors);
        return;
    }
    
    // Show loading state
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
        // Success
        showSuccessMessage();
        contactForm.reset();
        
        // Reset button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        
        // Log to console (for demo purposes)
        console.log('Form submitted:', formData);
    }, 1500);
}

function validateForm(data) {
    const errors = [];
    
    // Name validation
    if (data.name.length < 2) {
        errors.push('Name must be at least 2 characters long');
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    // Subject validation
    if (data.subject.length < 5) {
        errors.push('Subject must be at least 5 characters long');
    }
    
    // Message validation
    if (data.message.length < 20) {
        errors.push('Message must be at least 20 characters long');
    }
    
    return errors;
}

function showFormErrors(errors) {
    const errorHtml = `
        <div class="form-errors" style="
            background: #fee2e2;
            border: 1px solid #ef4444;
            border-radius: 8px;
            padding: 1rem;
            margin-bottom: 1rem;
            color: #991b1b;
        ">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <i class="fas fa-exclamation-circle"></i>
                <strong>Please fix the following errors:</strong>
            </div>
            <ul style="margin: 0; padding-left: 1.5rem;">
                ${errors.map(error => `<li>${error}</li>`).join('')}
            </ul>
        </div>
    `;
    
    // Remove existing errors
    const existingErrors = contactForm.querySelector('.form-errors');
    if (existingErrors) {
        existingErrors.remove();
    }
    
    // Add new errors
    contactForm.insertAdjacentHTML('afterbegin', errorHtml);
    
    // Scroll to errors
    contactForm.querySelector('.form-errors').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

function showSuccessMessage() {
    const successHtml = `
        <div class="form-success" style="
            background: #d1fae5;
            border: 1px solid #10b981;
            border-radius: 8px;
            padding: 1.5rem;
            margin-bottom: 1rem;
            color: #065f46;
            text-align: center;
            animation: fadeIn 0.3s ease;
        ">
            <i class="fas fa-check-circle" style="font-size: 3rem; color: #10b981; margin-bottom: 1rem;"></i>
            <h3 style="margin-bottom: 0.5rem;">Message Sent Successfully!</h3>
            <p style="margin: 0;">Thank you for contacting us. We'll get back to you soon.</p>
        </div>
    `;
    
    // Remove existing messages
    const existingSuccess = contactForm.querySelector('.form-success');
    const existingErrors = contactForm.querySelector('.form-errors');
    if (existingSuccess) existingSuccess.remove();
    if (existingErrors) existingErrors.remove();
    
    // Add success message
    contactForm.insertAdjacentHTML('afterbegin', successHtml);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        const successMsg = contactForm.querySelector('.form-success');
        if (successMsg) {
            successMsg.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => successMsg.remove(), 300);
        }
    }, 5000);
    
    // Scroll to success message
    contactForm.querySelector('.form-success').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

// Real-time validation
const formInputs = ['name', 'email', 'subject', 'message'];

formInputs.forEach(inputId => {
    const input = document.getElementById(inputId);
    if (input) {
        // Add input event for real-time feedback
        input.addEventListener('blur', function() {
            validateInput(this);
        });
        
        // Remove error state on input
        input.addEventListener('input', function() {
            this.classList.remove('error');
            const errorMsg = this.parentElement.querySelector('.input-error');
            if (errorMsg) errorMsg.remove();
        });
    }
});

function validateInput(input) {
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    switch (input.id) {
        case 'name':
            if (value.length < 2) {
                isValid = false;
                errorMessage = 'Name must be at least 2 characters';
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email';
            }
            break;
            
        case 'subject':
            if (value.length < 5) {
                isValid = false;
                errorMessage = 'Subject must be at least 5 characters';
            }
            break;
            
        case 'message':
            if (value.length < 20) {
                isValid = false;
                errorMessage = 'Message must be at least 20 characters';
            }
            break;
    }
    
    if (!isValid) {
        showInputError(input, errorMessage);
    }
    
    return isValid;
}

function showInputError(input, message) {
    // Remove existing error
    const existingError = input.parentElement.querySelector('.input-error');
    if (existingError) existingError.remove();
    
    // Add error class
    input.classList.add('error');
    input.style.borderColor = '#ef4444';
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'input-error';
    errorDiv.style.cssText = 'color: #ef4444; font-size: 0.875rem; margin-top: 0.25rem;';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    
    input.parentElement.appendChild(errorDiv);
}

// Character counter for message
const messageField = document.getElementById('message');
if (messageField) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.style.cssText = 'text-align: right; font-size: 0.875rem; color: #6b7280; margin-top: 0.25rem;';
    
    messageField.parentElement.appendChild(counter);
    
    messageField.addEventListener('input', function() {
        const length = this.value.length;
        const minLength = 20;
        
        if (length < minLength) {
            counter.textContent = `${minLength - length} more characters needed`;
            counter.style.color = '#ef4444';
        } else {
            counter.textContent = `${length} characters`;
            counter.style.color = '#10b981';
        }
    });
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-10px);
        }
    }
    
    .form-control.error {
        border-color: #ef4444 !important;
    }
    
    .form-control:focus {
        outline: none;
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
`;
document.head.appendChild(style);

// Initialize
console.log('Contact form initialized');
console.log('Real-time validation enabled');