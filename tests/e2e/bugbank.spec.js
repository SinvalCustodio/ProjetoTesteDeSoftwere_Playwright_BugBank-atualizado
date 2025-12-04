const { test, expect } = require('@playwright/test');
const { v4: uuidv4 } = require('uuid');

test.describe('BugBank E2E Tests', () => {

  let email;
  let name;
  let password;
  let accountNumber;

  test.beforeEach(() => {
    // Gerar dados únicos para cada teste
    const uniqueId = uuidv4().substring(0, 8);
    email = `test${uniqueId}@example.com`;
    name = `User ${uniqueId}`;
    password = 'Test@123';
  });

  test('1. Cadastro com Sucesso', async ({ page }) => {
    await page.goto('/');

    // Clicar no botão de registrar
    await page.click('button:has-text("Registrar")');

    // Preencher o formulário
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="passwordConfirmation"]', password);

    // Ativar a opção "Criar conta com saldo"
    await page.check('input[name="toggleAddBalance"]');

    // Clicar no botão de cadastrar
    await page.click('button:has-text("Cadastrar")');

    // Validar a mensagem de sucesso
    await expect(page.locator('div.modal-body')).toContainText('foi criada com sucesso');

    // Fechar o modal
    await page.click('button:has-text("Fechar")');

    // Salvar o número da conta (que aparece no modal antes de fechar) - podemos extrair do modal
    const modalText = await page.locator('div.modal-body').textContent();
    // Exemplo de texto: "A conta 1234-5 foi criada com sucesso"
    const match = modalText.match(/conta (\d+-\d+)/);
    if (match) {
      accountNumber = match[1];
      console.log(`Conta criada: ${accountNumber}`);
    }
  });

  test('2. Login e Validação de Saldo', async ({ page }) => {
    // Primeiro, criar uma conta (já que cada teste é independente)
    await page.goto('/');
    await page.click('button:has-text("Registrar")');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="passwordConfirmation"]', password);
    await page.check('input[name="toggleAddBalance"]');
    await page.click('button:has-text("Cadastrar")');
    await expect(page.locator('div.modal-body')).toContainText('foi criada com sucesso');
    const modalText = await page.locator('div.modal-body').textContent();
    const match = modalText.match(/conta (\d+-\d+)/);
    if (match) {
      accountNumber = match[1];
    }
    await page.click('button:has-text("Fechar")');

    // Agora, fazer login
    await page.fill('input[placeholder="Informe seu e-mail"]', email);
    await page.fill('input[placeholder="Informe sua senha"]', password);
    await page.click('button:has-text("Acessar")');

    // Validar que o nome do usuário aparece na home
    await expect(page.locator('p#textName')).toContainText(name);

    // Validar que o saldo da conta é maior que zero
    const balanceText = await page.locator('p#textBalance').textContent();
    // Remover "R$ " e converter para número
    const balance = parseFloat(balanceText.replace('R$ ', '').replace(',', '.'));
    expect(balance).toBeGreaterThan(0);
    console.log(`Saldo da conta ${accountNumber}: R$ ${balance}`);
  });

  test('3. Transferência (Desafio de Lógica)', async ({ page }) => {
    // Criar uma conta para transferência (conta origem)
    await page.goto('/');
    await page.click('button:has-text("Registrar")');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="name"]', name);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="passwordConfirmation"]', password);
    await page.check('input[name="toggleAddBalance"]');
    await page.click('button:has-text("Cadastrar")');
    await expect(page.locator('div.modal-body')).toContainText('foi criada com sucesso');
    await page.click('button:has-text("Fechar")');

    // Fazer login
    await page.fill('input[placeholder="Informe seu e-mail"]', email);
    await page.fill('input[placeholder="Informe sua senha"]', password);
    await page.click('button:has-text("Acessar")');

    // Clicar no botão de transferência
    await page.click('button:has-text("Transferência")');

    // Verificar se o modal de transferência abre corretamente
    await expect(page.locator('div.modal-header')).toContainText('Transferência');

    // Tentar transferir para uma conta inválida (apenas clicar no botão de transferir sem preencher)
    await page.click('button:has-text("Transferir agora")');

    // Verificar se aparece mensagem de erro (esperado)
    await expect(page.locator('text=É necessário informar o número da conta')).toBeVisible();

    // Fechar o modal
    await page.click('button:has-text("Fechar")');
  });

});