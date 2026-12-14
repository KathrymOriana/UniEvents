describe('Autenticación y permisos', () => {
  it('rechaza credenciales incorrectas', () => {
    cy.visit('/login');
    cy.get('#email').type('ana@unievents.edu.pe');
    cy.get('#password').type('incorrecta');
    cy.contains('button', 'Iniciar sesión').click();
    cy.get('[role=alert]').should('contain', 'Correo o contraseña incorrectos');
  });

  it('el administrador entra a su dashboard', () => {
    cy.loginByUi('admin');
    cy.location('pathname').should('eq', '/admin');
    cy.contains('Analítica de UniEvents');
  });

  it('un visitante no puede abrir el panel de administración', () => {
    cy.visit('/admin');
    cy.location('pathname').should('eq', '/login');
  });

  it('un estudiante no accede al panel de administración', () => {
    cy.loginAs('student');
    cy.visit('/admin');
    cy.location('pathname').should('eq', '/app');
  });
});
