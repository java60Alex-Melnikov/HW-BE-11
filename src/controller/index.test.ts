import supertest from "supertest";
import test from "node:test";
import assert from "assert/strict";
import app from "./routes/mainRoutes.ts";
const USER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiVVNFUiIsImlhdCI6MTc1NTM1MTQ3Miwic3ViIjoidXNlckB0ZWwtcmFuLmNvbSJ9.MfXhI6woAdHNqCiNyOQ0CSZlK44qiyTfkUFdEwt_-M0";
const ADMIN_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiQURNSU4iLCJpYXQiOjE3NTUzNTE0NTEsInN1YiI6ImFkbWluQHRlbC1yYW4uY29tIn0.-SPb4MT7eecRS50JEdnzVnMBaIHzIMPyqbMMjBlAHlo";

const validUserLogin = {
    email: "user@tel-ran.com",
    password: "password" 
};

const validAdminLogin = {
    email: "admin@tel-ran.com", 
    password: "admin" 
};

const invalidLogin = {
    email: "wrong@email.com",
    password: "wrongpass"
};

const validEmployee = {
    fullName: "John Smith Test",
    department: "QA",
    birthDate: "1990-01-15", 
    salary: 25000,
    avatar: ""
};

test("get employees with 401", async () => {
    const response = await supertest(app).get("/employees");
    assert.equal(response.statusCode, 401);
});

test("get employees with 200", async () => {
    const response = await supertest(app)
        .get("/employees")
        .set("Authorization", "Bearer " + USER_TOKEN);
    
    assert.equal(response.statusCode, 200);
    assert.ok(Array.isArray(response.body));
});
