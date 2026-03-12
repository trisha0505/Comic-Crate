// Clear admin cache and test admin visibility
// Open browser console and run this:

console.log('=== ADMIN CACHE DEBUG ===');

// Check current admin data
const adminData = localStorage.getItem('admin');
console.log('Current admin data:', adminData);

// Clear admin data
localStorage.removeItem('admin');
console.log('Admin data cleared');

// Check if cleared
const clearedData = localStorage.getItem('admin');
console.log('Admin data after clearing:', clearedData);

// Reload page to see changes
console.log('Reload the page to see if admin section is hidden');
// window.location.reload();
