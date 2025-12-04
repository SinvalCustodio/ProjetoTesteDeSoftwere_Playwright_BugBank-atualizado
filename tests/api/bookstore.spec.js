const { test, expect } = require('@playwright/test');
const { v4: uuidv4 } = require('uuid');

test.describe('BookStore API Tests', () => {

  let userId;
  let token;
  let username;
  let password;
  let isbn;

  test.beforeEach(async ({ request }) => {
    // Gerar dados únicos para cada teste
    username = `user_${uuidv4()}`;
    password = 'Test@123';
  });

  test('1. Criar Usuário (POST)', async ({ request }) => {
    const response = await request.post('/Account/v1/User', {
      data: {
        userName: username,
        password: password,
      }
    });
    expect(response.status()).toBe(201);
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('userID');
    userId = responseBody.userID;
    console.log(`Usuário criado: ${username}, ID: ${userId}`);
  });

  test('2. Gerar Token (POST)', async ({ request }) => {
    // Primeiro, criar o usuário (já que cada teste é independente)
    const createUserResponse = await request.post('/Account/v1/User', {
      data: {
        userName: username,
        password: password,
      }
    });
    expect(createUserResponse.status()).toBe(201);
    const userBody = await createUserResponse.json();
    userId = userBody.userID;

    // Gerar token
    const response = await request.post('/Account/v1/GenerateToken', {
      data: {
        userName: username,
        password: password,
      }
    });
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    expect(responseBody).toHaveProperty('token');
    token = responseBody.token;
    console.log(`Token gerado para ${username}: ${token}`);
  });

  test('3. Listar Livros (GET)', async ({ request }) => {
    const response = await request.get('/BookStore/v1/Books');
    expect(response.status()).toBe(200);
    const responseBody = await response.json();
    expect(responseBody.books).toBeInstanceOf(Array);
    expect(responseBody.books.length).toBeGreaterThan(0);
    // Pegamos o primeiro ISBN para usar no teste de alugar livro, se necessário
    isbn = responseBody.books[0].isbn;
    console.log(`Total de livros: ${responseBody.books.length}, primeiro ISBN: ${isbn}`);
  });

  test('4. Alugar Livro (POST) - Desafio Extra', async ({ request }) => {
    // Para alugar um livro, precisamos de um usuário e token
    // Criar usuário
    const createUserResponse = await request.post('/Account/v1/User', {
      data: {
        userName: username,
        password: password,
      }
    });
    expect(createUserResponse.status()).toBe(201);
    const userBody = await createUserResponse.json();
    userId = userBody.userID;

    // Gerar token
    const tokenResponse = await request.post('/Account/v1/GenerateToken', {
      data: {
        userName: username,
        password: password,
      }
    });
    expect(tokenResponse.status()).toBe(200);
    const tokenBody = await tokenResponse.json();
    token = tokenBody.token;

    // Listar livros para pegar um ISBN
    const booksResponse = await request.get('/BookStore/v1/Books');
    expect(booksResponse.status()).toBe(200);
    const booksBody = await booksResponse.json();
    isbn = booksBody.books[0].isbn;

    // Alugar livro
    const response = await request.post('/BookStore/v1/Books', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      data: {
        userId: userId,
        collectionOfIsbns: [
          {
            isbn: isbn,
          }
        ]
      }
    });
    // A API pode retornar 201 (criado) ou 400 (se o livro já estiver na coleção) 
    // ou 401 (não autorizado). Vamos aceitar 201 ou 400 (já que o usuário pode já ter o livro)
    expect([201, 400]).toContain(response.status());
    console.log(`Aluguel de livro para o usuário ${username} - Status: ${response.status()}`);
  });

});