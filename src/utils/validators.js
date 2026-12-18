export const rules = {
  fullName: {
    required: 'Full name is required',
    minLength: { value: 3, message: 'Name must be at least 3 characters' },
    maxLength: { value: 60, message: 'Name is too long' },
  },
  email: {
    required: 'Email is required',
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email address' },
  },
  phone: {
    required: 'Phone number is required',
    pattern: { value: /^\+?[\d\s()-]{7,20}$/, message: 'Enter a valid phone number' },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 8, message: 'Use at least 8 characters' },
  },
  required: (label) => ({ required: `${label} is required` }),
  // Messages are English keys; <Field> translates them when displayed.
};

export const passwordStrength = (pw = '') => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
};
