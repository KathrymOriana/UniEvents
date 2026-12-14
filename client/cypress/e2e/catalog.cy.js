describe('Catálogo público', () => {
  it('muestra la página de inicio con eventos y categorías', () => {
    cy.visit('/');
    cy.contains('h1', /vive la universidad/i);
    cy.get('.event-card').should('have.length.at.least', 1);
    cy.contains('footer', 'unievents@universidad.edu.pe');
  });

  it('busca eventos en el catálogo', () => {
    cy.visit('/eventos');
    cy.get('#q').type('Vóley{enter}');
    cy.url().should('include', 'search=');
    cy.get('.event-card').should('have.length', 1).and('contain', 'Campeonato Interfacultades de Vóley');
  });

  it('filtra por categoría y abre el detalle', () => {
    cy.visit('/eventos');
    cy.contains('button', 'Deportivos').click();
    cy.get('.event-card').each(($c) => cy.wrap($c).should('contain', 'Deportivos'));
    cy.contains('a', 'Ver detalles').first().click();
    cy.contains('button', /Inscribirme|Inscripciones cerradas/);
  });

  it('muestra el estado vacío si no hay coincidencias', () => {
    cy.visit('/eventos?search=zzzzzz');
    cy.contains('No encontramos eventos');
  });
});
