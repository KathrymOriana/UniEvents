describe('CRUD de eventos (administrador)', () => {
  const TITLE = `Evento de prueba ${Date.now()}`;
  beforeEach(() => { cy.loginAs('admin'); });

  it('crea, edita y elimina un evento', () => {
    cy.visit('/admin/eventos/nuevo');
    cy.contains('button', 'Registrar evento').click();
    cy.contains('Este campo es obligatorio');

    cy.get('#title').type(TITLE);
    cy.get('#description').type('Descripción de un evento creado por Cypress.');
    cy.get('#categoryId').select('Académicos');
    cy.get('#startAt').type('2027-03-10T10:00');
    cy.get('#location').type('Aula Magna');
    cy.get('#status').select('Publicado');
    cy.contains('button', 'Registrar evento').click();
    cy.get('#ev-search').type(TITLE);
    cy.contains('.ev-card', TITLE);

    cy.contains('.ev-card', TITLE).find('a[aria-label^="Editar"]').click();
    cy.get('#capacity').clear().type('25');
    cy.contains('button', 'Guardar cambios').click();
    cy.get('#ev-search').type(TITLE);
    cy.contains('.ev-card', TITLE).should('contain', '25 libres');

    cy.contains('.ev-card', TITLE).find('button[aria-label^="Eliminar"]').click();
    cy.contains('button', 'Eliminar').click();
    cy.contains('.ev-card', TITLE).should('not.exist');
  });
});
