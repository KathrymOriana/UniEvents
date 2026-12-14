const ACCOUNTS = {
  admin: { email: 'admin@unievents.edu.pe', password: 'Admin123!' },
  student: { email: 'ana@unievents.edu.pe', password: 'Student123!' },
};

Cypress.Commands.add('loginAs', (role) => {
  cy.request('POST', '/api/auth/login', ACCOUNTS[role]);
});

Cypress.Commands.add('loginByUi', (role) => {
  cy.visit('/login');
  cy.get('#email').type(ACCOUNTS[role].email);
  cy.get('#password').type(ACCOUNTS[role].password);
  cy.contains('button', 'Iniciar sesión').click();
});

// Deja al estudiante sin inscripción en el evento indicado para que el caso sea repetible
Cypress.Commands.add('clearRegistration', (title) => {
  cy.loginAs('student');
  cy.request('/api/registrations/me').then(({ body }) => {
    body.filter((r) => r.title === title && r.status === 'CONFIRMED').forEach((r) => cy.request('DELETE', `/api/registrations/${r.id}`));
  });
});
