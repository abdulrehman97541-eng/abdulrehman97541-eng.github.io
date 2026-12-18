document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitButton = document.getElementById("submit-form");
  const clearButton = document.getElementById("clear-form");
  const phoneInput = document.getElementById("phone");
  const resultSection = document.getElementById("form-result");
  const resultValues = document.getElementById("form-result-values");

  const fields = {
    firstName: {
      input: document.getElementById("first-name"),
      validate: (value) => /^[A-Za-zÀ-ž]+(?:[ '-][A-Za-zÀ-ž]+)*$/.test(value),
      message: "Enter a first name using letters only."
    },
    lastName: {
      input: document.getElementById("last-name"),
      validate: (value) => /^[A-Za-zÀ-ž]+(?:[ '-][A-Za-zÀ-ž]+)*$/.test(value),
      message: "Enter a last name using letters only."
    },
    email: {
      input: document.getElementById("email"),
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      message: "Enter a valid email address."
    },
    phone: {
      input: phoneInput,
      validate: (value) => /^\+370 6\d{2} \d{5}$/.test(value),
      message: "Enter a Lithuanian phone number."
    },
    address: {
      input: document.getElementById("address"),
      validate: (value) => value.trim().length >= 3,
      message: "Enter at least 3 characters for the address."
    },
    ratingWeb: {
      input: document.getElementById("rating-web"),
      validate: (value) => value !== "" && Number(value) >= 1 && Number(value) <= 10,
      message: "Rating must be from 1 to 10."
    },
    ratingProgramming: {
      input: document.getElementById("rating-programming"),
      validate: (value) => value !== "" && Number(value) >= 1 && Number(value) <= 10,
      message: "Rating must be from 1 to 10."
    },
    ratingAI: {
      input: document.getElementById("rating-ai"),
      validate: (value) => value !== "" && Number(value) >= 1 && Number(value) <= 10,
      message: "Rating must be from 1 to 10."
    }
  };

  function formatLithuanianPhone(rawValue) {
    let digits = rawValue.replace(/\D/g, "");

    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("00370")) {
      digits = digits.slice(5);
    }

    digits = digits.slice(0, 8);

    if (!digits) return "";
    if (digits.length === 1) return "+370 " + digits;
    if (digits.length <= 3) return "+370 " + digits;
    if (digits.length <= 8) return "+370 " + digits.slice(0, 3) + " " + digits.slice(3);

    return "+370 " + digits.slice(0, 3) + " " + digits.slice(3);
  }

  phoneInput.addEventListener("input", function () {
    phoneInput.value = formatLithuanianPhone(phoneInput.value);
    validateForm();
  });

  function validateField(fieldName) {
    const field = fields[fieldName];
    const value = field.input.value.trim();
    const errorElement = form.querySelector('[data-error-for="' + fieldName + '"]');
    const isValid = value !== "" && field.validate(value);

    field.input.classList.toggle("is-invalid", !isValid);
    field.input.classList.toggle("is-valid", isValid);
    errorElement.textContent = isValid ? "" : (value === "" ? "This field is required." : field.message);

    return isValid;
  }

  function validateForm() {
    let isFormValid = true;

    Object.keys(fields).forEach(function (fieldName) {
      if (!validateField(fieldName)) isFormValid = false;
    });

    submitButton.disabled = !isFormValid;
    return isFormValid;
  }

  Object.keys(fields).forEach(function (fieldName) {
    fields[fieldName].input.addEventListener("input", validateForm);
    fields[fieldName].input.addEventListener("blur", validateForm);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) return;

    const formData = {
      firstName: fields.firstName.input.value.trim(),
      lastName: fields.lastName.input.value.trim(),
      email: fields.email.input.value.trim(),
      phone: fields.phone.input.value.trim(),
      address: fields.address.input.value.trim(),
      ratingWeb: Number(fields.ratingWeb.input.value),
      ratingProgramming: Number(fields.ratingProgramming.input.value),
      ratingAI: Number(fields.ratingAI.input.value)
    };

    console.log(formData);

    const average = (
      formData.ratingWeb +
      formData.ratingProgramming +
      formData.ratingAI
    ) / 3;

    resultValues.innerHTML =
      "<p><strong>First name:</strong> " + escapeHtml(formData.firstName) + "</p>" +
      "<p><strong>Last name:</strong> " + escapeHtml(formData.lastName) + "</p>" +
      "<p><strong>Email:</strong> " + escapeHtml(formData.email) + "</p>" +
      "<p><strong>Phone number:</strong> " + escapeHtml(formData.phone) + "</p>" +
      "<p><strong>Address:</strong> " + escapeHtml(formData.address) + "</p>" +
      "<p><strong>Web development rating:</strong> " + formData.ratingWeb + "</p>" +
      "<p><strong>Programming rating:</strong> " + formData.ratingProgramming + "</p>" +
      "<p><strong>Artificial intelligence rating:</strong> " + formData.ratingAI + "</p>" +
      "<p class=\"form-average\"><strong>" + escapeHtml(formData.firstName) + " " +
      escapeHtml(formData.lastName) + ":</strong> " + average.toFixed(2) + "</p>";

    resultSection.hidden = false;
  });

  clearButton.addEventListener("click", function () {
    form.reset();

    Object.keys(fields).forEach(function (fieldName) {
      fields[fieldName].input.classList.remove("is-invalid", "is-valid");
      const errorElement = form.querySelector('[data-error-for="' + fieldName + '"]');
      errorElement.textContent = "";
    });

    submitButton.disabled = true;
    resultValues.innerHTML = "";
    resultSection.hidden = true;
  });

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
  }

  validateForm();
});
