// The "leaked" credential table for Challenge 1.
// Only hashes live here. Plaintext passwords are never stored in the app.
// md5: unsalted MD5 (the vulnerable version)
// bcrypt: bcrypt, cost 10, unique random salt per user (the fixed version)
export const LEAKED_USERS = [
  {
    id: 1001,
    username: 'mwilson',
    role: 'admin',
    md5: '89741f2cca2896a0087354994aa2c108',
    bcrypt: '$2a$10$fasmCWZqLQEzpeVXKdmayeGYRw2wQD1BHRB3WHF5Yj8bbvbXaDOL2',
  },
  {
    id: 1012,
    username: 'jreyes',
    role: 'user',
    md5: 'e90664c0af74160644d29e4d6147969b',
    bcrypt: '$2a$10$sLFbk1/62rI4bT0XcSQf6OOr3HccHThPmpRESsZo6QucC9pBsCofC',
  },
  {
    id: 1033,
    username: 'tnguyen',
    role: 'user',
    md5: 'e90664c0af74160644d29e4d6147969b',
    bcrypt: '$2a$10$hQa1Yv15umihj1Aua9Q9N.At3KqujR6hAg/KL8BGM5nPZCKgjg7KW',
  },
  {
    id: 1047,
    username: 'scarter',
    role: 'user',
    md5: '6dd5bbd456e9c74661b3dccc59dcf167',
    bcrypt: '$2a$10$YgrhKXthpQGOsSUF4aOej.YpsXZ111q0B.VGnF2/Q5ZprO7MS2qPG',
  },
  {
    id: 1058,
    username: 'dpatel',
    role: 'user',
    md5: '7c6a180b36896a0a8c02787eeafb0e4c',
    bcrypt: '$2a$10$.k1/hfGszLtE0MDxlYfmfOwiXlHKM5M3flaJybXCQWJMXunLKQPW2',
  },
  {
    id: 1066,
    username: 'lbrooks',
    role: 'user',
    md5: '0d107d09f5bbe40cade3de5c71e9e9b7',
    bcrypt: '$2a$10$hINUfVrE6ZVeTBXwG7Nt/.pNxQ1bFiDgUB03YqS4WedkJ5E53SsWC',
  },
];

// Employee directory used by Challenge 2 (the fake API reads from this).
export const EMPLOYEES = {
  1001: {
    id: 1001,
    name: 'Marcus Wilson',
    title: 'IT Administrator',
    department: 'Information Technology',
    email: 'mwilson@northwind-logistics.com',
    phone: '(803) 555-0101',
    hireDate: '2014-03-17',
    payRate: '$41.25 / hr',
    privateNotes:
      'Break-glass admin account. Do not share. Recovery flag: NW{ch4ng3d_th3_1d_g0t_th3_d4t4}',
  },
  1012: {
    id: 1012,
    name: 'Jenna Reyes',
    title: 'HR Manager',
    department: 'Human Resources',
    email: 'jreyes@northwind-logistics.com',
    phone: '(803) 555-0112',
    hireDate: '2017-08-02',
    payRate: '$38.10 / hr',
    privateNotes: 'Handles benefits enrollment and disciplinary records.',
  },
  1033: {
    id: 1033,
    name: 'Tom Nguyen',
    title: 'Fleet Supervisor',
    department: 'Fleet Maintenance',
    email: 'tnguyen@northwind-logistics.com',
    phone: '(803) 555-0133',
    hireDate: '2016-05-23',
    payRate: '$34.75 / hr',
    privateNotes: 'Approves parts orders over $2,500.',
  },
  1047: {
    id: 1047,
    name: 'Sam Carter',
    title: 'Diesel Technician',
    department: 'Fleet Maintenance',
    email: 'scarter@northwind-logistics.com',
    phone: '(803) 555-0147',
    hireDate: '2021-01-11',
    payRate: '$27.40 / hr',
    privateNotes: 'ASE certified. Brake and air system specialist.',
  },
  1058: {
    id: 1058,
    name: 'Devi Patel',
    title: 'Accounts Payable',
    department: 'Finance',
    email: 'dpatel@northwind-logistics.com',
    phone: '(803) 555-0158',
    hireDate: '2019-10-07',
    payRate: '$29.90 / hr',
    privateNotes: 'Can change vendor payment details in the billing system.',
  },
  1066: {
    id: 1066,
    name: 'Lena Brooks',
    title: 'Dispatcher',
    department: 'Operations',
    email: 'lbrooks@northwind-logistics.com',
    phone: '(803) 555-0166',
    hireDate: '2022-06-20',
    payRate: '$24.60 / hr',
    privateNotes: 'Night shift. Covers weekend dispatch.',
  },
};

// Who you are logged in as for Challenge 2.
export const CURRENT_SESSION = { userId: 1047, role: 'user', name: 'Sam Carter' };
