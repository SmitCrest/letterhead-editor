/**
 * Common placeholders for letterhead documents
 */
export const PLACEHOLDERS = {
  // Personal Information
  name: { key: "{name}", label: "Name", category: "Personal", example: "John Doe" },
  designation: { key: "{designation}", label: "Designation", category: "Personal", example: "Software Engineer" },
  employee_id: { key: "{employee_id}", label: "Employee ID", category: "Personal", example: "EMP001" },
  email: { key: "{email}", label: "Email", category: "Personal", example: "john.doe@company.com" },
  phone: { key: "{phone}", label: "Phone", category: "Personal", example: "+1 234-567-8900" },
  
  // HR Information
  hr_name: { key: "{hr_name}", label: "HR Name", category: "HR", example: "Jane Smith" },
  hr_designation: { key: "{hr_designation}", label: "HR Designation", category: "HR", example: "HR Manager" },
  hr_email: { key: "{hr_email}", label: "HR Email", category: "HR", example: "hr@company.com" },
  
  // Dates
  date: { key: "{date}", label: "Date", category: "Date", example: "December 5, 2024" },
  joining_date: { key: "{joining_date}", label: "Joining Date", category: "Date", example: "January 15, 2024" },
  current_date: { key: "{current_date}", label: "Current Date", category: "Date", example: "December 5, 2024" },
  offer_date: { key: "{offer_date}", label: "Offer Date", category: "Date", example: "December 1, 2024" },
  
  // Company Information
  company_name: { key: "{company_name}", label: "Company Name", category: "Company", example: "Acme Corporation" },
  department: { key: "{department}", label: "Department", category: "Company", example: "Engineering" },
  location: { key: "{location}", label: "Location", category: "Company", example: "New York, NY" },
  address: { key: "{address}", label: "Address", category: "Company", example: "123 Main St, New York, NY 10001" },
  
  // Signature
  signature: { key: "{signature}", label: "Signature", category: "Signature", example: "[Signature]" },
  digital_signature: { key: "{digital_signature}", label: "Digital Signature", category: "Signature", example: "[Digital Signature]" },
  
  // Salary & Benefits
  salary: { key: "{salary}", label: "Salary", category: "Compensation", example: "$75,000" },
  currency: { key: "{currency}", label: "Currency", category: "Compensation", example: "USD" },
  
  // Additional
  reference_number: { key: "{reference_number}", label: "Reference Number", category: "Other", example: "REF-2024-001" },
  subject: { key: "{subject}", label: "Subject", category: "Other", example: "Offer Letter" },
};

/**
 * Get all placeholder keys
 */
export function getAllPlaceholderKeys() {
  return Object.values(PLACEHOLDERS).map(p => p.key);
}

/**
 * Get placeholders by category
 */
export function getPlaceholdersByCategory() {
  const categories = {};
  Object.values(PLACEHOLDERS).forEach(placeholder => {
    if (!categories[placeholder.category]) {
      categories[placeholder.category] = [];
    }
    categories[placeholder.category].push(placeholder);
  });
  return categories;
}

/**
 * Replace placeholders in text with values
 */
export function replacePlaceholders(text, values) {
  if (!text) return text;
  
  let result = text;
  Object.keys(values).forEach(key => {
    const placeholder = `{${key}}`;
    const value = values[key] || "";
    // Replace all occurrences
    result = result.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
  });
  
  // Replace current_date with actual current date if not provided
  if (result.includes("{current_date}") && !values.current_date) {
    const today = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    result = result.replace(/{current_date}/g, today);
  }
  
  return result;
}

/**
 * Extract all placeholders from text
 */
export function extractPlaceholders(text) {
  if (!text) return [];
  const matches = text.match(/{[^}]+}/g);
  return matches ? [...new Set(matches)] : [];
}

