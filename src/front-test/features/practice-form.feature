@PracticeForm @Smoke
Feature: Formulario DemoQA - Practice Form

  Background:
    Given El usuario navega al Practice Form

  # TC-01 (Negativo)
  Scenario: Verificar que el apellido es obligatorio
    When El usuario completa el nombre con "Andreina" y deja el apellido vacío
    And El usuario intenta enviar el formulario
    Then El usuario ve que el campo Apellido es inválido

  # TC-02 (Negativo)
  Scenario: Verificar que el teléfono rechaza números con menos de 10 dígitos
    When El usuario completa el teléfono con "12345"
    And El usuario intenta enviar el formulario
    Then El usuario ve que el campo Teléfono es inválido

  # TC-03 (Negativo)
  Scenario: Verificar que el email inválido es rechazado
    When El usuario completa el email con "correo_invalido"
    And El usuario intenta enviar el formulario
    Then El usuario ve que el campo Email es inválido

  # TC-04 (Negativo)
  Scenario: Verificar radio, checkbox y dropdown con campos obligatorios faltantes
    When El usuario completa el nombre con "Andreina" y el apellido con "Bacirca"
    And El usuario selecciona el género "Female"
    And El usuario marca el hobby "Music"
    And El usuario selecciona el estado "NCR" y la ciudad "Delhi"
    And El usuario intenta enviar el formulario
    Then El usuario permanece en la página hasta completar los campos obligatorios restantes

  # TC-05 (Positivo)
  Scenario: Envío exitoso con datos válidos
    When El usuario completa todos los campos obligatorios con datos válidos
    And El usuario selecciona el género "Female"
    And El usuario marca el hobby "Music"
    And El usuario selecciona el estado "NCR" y la ciudad "Delhi"
    And El usuario envía el formulario
    And El usuario ve el modal de confirmación
    And El usuario cierra el modal de confirmación
    Then El usuario permanece en el Practice Form
