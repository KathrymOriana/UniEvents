describe('Flujo completo de inscripción (estudiante)', () => {
  const TITLE = 'Campeonato Interfacultades de Vóley';
  beforeEach(() => cy.clearRegistration(TITLE));

  it('se inscribe desde su panel, lo ve en "Mis inscripciones" y lo cancela', () => {
    cy.loginByUi('student');
    cy.contains('a', 'Explorar eventos').click();
    cy.location('pathname').should('eq', '/app/eventos');
    cy.get('.ev-card').contains(TITLE).click();
    cy.contains('button', 'Inscribirme').click();
    cy.contains('Inscripción confirmada');
    cy.contains('a', 'Mis inscripciones').click();
    cy.contains('.reg-item', TITLE).within(() => cy.contains('button', 'Cancelar inscripción').click());
    cy.contains('button', 'Sí, cancelar').click();
    cy.contains('Inscripción cancelada');
  });

  it('un visitante debe iniciar sesión antes de inscribirse', () => {
    cy.visit('/eventos');
    cy.get('.event-card').contains(TITLE).click();
    cy.contains('button', 'Inscribirme').click();
    cy.location('pathname').should('eq', '/login');
  });
});
