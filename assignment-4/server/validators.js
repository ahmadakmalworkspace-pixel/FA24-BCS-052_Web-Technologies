const rules = {
  name: {
    regex: /^[A-Za-z][A-Za-z .'-]{1,49}$/,
    message: "Name must be 2 to 50 characters, letters only."
  },
  email: {
    regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    message: "Enter a valid email address, like name@example.com."
  },
  phone: {
    regex: /^(\+92|0)3\d{2}-?\d{7}$/,
    message: "Enter a valid mobile number, like 0300-1234567 or +923001234567."
  },
  address: {
    regex: /^[A-Za-z0-9][A-Za-z0-9 ,.'#/-]{9,99}$/,
    message: "Address must be 10 to 100 characters (letters, numbers and , . # / -)."
  }
};

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

function checkFields(data, fieldNames) {
  const values = {};
  const errors = [];
  for (const field of fieldNames) {
    const value = clean(data?.[field]);
    values[field] = value;
    if (!rules[field].regex.test(value)) errors.push({ field, message: rules[field].message });
  }
  return { values, errors };
}

module.exports = { rules, clean, checkFields };
