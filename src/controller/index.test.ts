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
    fullName: "Ivan Ivanov",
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

test("login with valid user credentials returns 200", async () => {
    const response = await supertest(app)
        .post("/login")
        .send(validUserLogin);
    
    assert.equal(response.statusCode, 200);
    assert.ok(response.body.accessToken);
    assert.equal(response.body.user.email, validUserLogin.email);
});

test("login with valid admin credentials returns 200", async () => {
    const response = await supertest(app)
        .post("/login")
        .send(validAdminLogin);
    
    assert.equal(response.statusCode, 200);
    assert.ok(response.body.accessToken);
    assert.equal(response.body.user.email, validAdminLogin.email);
});

test("login with invalid credentials returns 400", async () => {
    const response = await supertest(app)
        .post("/login")
        .send(invalidLogin);
    
    assert.equal(response.statusCode, 400);
});

test("login with missing email returns 400", async () => {
    const response = await supertest(app)
        .post("/login")
        .send({ password: "password" });
    
    assert.equal(response.statusCode, 400);
});

test("login with missing password returns 500", async () => {
    const response = await supertest(app)
        .post("/login")
        .send({ email: "user@tel-ran.com" });
    
    assert.equal(response.statusCode, 500);
});

test("create employee without auth returns 401", async () => {
    const response = await supertest(app)
        .post("/employees")
        .send(validEmployee);
    
    assert.equal(response.statusCode, 401);
});

test("create employee with user role returns 403", async () => {
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + USER_TOKEN)
        .send(validEmployee);
    
    assert.equal(response.statusCode, 403);
});

test("create employee with admin role returns 200", async () => {
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send(validEmployee);
    
    assert.equal(response.statusCode, 200);
    assert.ok(typeof response.body === 'object');
});

test("create employee with short name returns 400", async () => {
    const invalidEmployee = {
        ...validEmployee,
        fullName: "Iv" 
    };

    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send(invalidEmployee);
    
    assert.equal(response.statusCode, 400);
});

test("create employee with invalid department returns 400", async () => {
    const invalidEmployee = {
        ...validEmployee,
        department: "InvalidDepartment"
    };
    
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send(invalidEmployee);
    
    assert.equal(response.statusCode, 400);
});

test("create employee with invalid salary returns 400", async () => {
    const invalidEmployee = {
        ...validEmployee,
        salary: 1000 
    };
    
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send(invalidEmployee);
    
    assert.equal(response.statusCode, 400);
});

test("create employee with invalid date returns 400", async () => {
    const invalidEmployee = {
        ...validEmployee,
        birthDate: "invalid-date"
    };
    
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send(invalidEmployee);
    
    assert.equal(response.statusCode, 400);
});

test("update employee without auth returns 401", async () => {
    const response = await supertest(app)
        .patch("/employees/test-id")
        .send({ salary: 30000 });
    
    assert.equal(response.statusCode, 401);
});

test("update employee with user role returns 403", async () => {
    const response = await supertest(app)
        .patch("/employees/test-id")
        .set("Authorization", "Bearer " + USER_TOKEN)
        .send({ salary: 30000 });
    
    assert.equal(response.statusCode, 403);
});

test("update employee with admin role returns 200", async () => {
    const response = await supertest(app)
        .patch("/employees/any-id")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send({ salary: 30000 });
    
    assert.equal(response.statusCode, 200);
    assert.ok(typeof response.body === 'object');
});

test("update employee with invalid salary returns 400", async () => {
    const response = await supertest(app)
        .patch("/employees/any-id")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send({ salary: 100000 }); 
    
    assert.equal(response.statusCode, 400);
});

test("delete employee without auth returns 401", async () => {
    const response = await supertest(app)
        .delete("/employees/test-id");
    
    assert.equal(response.statusCode, 401);
});

test("delete employee with user role returns 403", async () => {
    const response = await supertest(app)
        .delete("/employees/test-id")
        .set("Authorization", "Bearer " + USER_TOKEN);
    
    assert.equal(response.statusCode, 403);
});

test("delete employee with admin role returns 200", async () => {
    const response = await supertest(app)
        .delete("/employees/any-id")
        .set("Authorization", "Bearer " + ADMIN_TOKEN);
    
    assert.equal(response.statusCode, 200);
    assert.ok(typeof response.body === 'object');
});

test("get employees with department filter returns 200", async () => {
    const response = await supertest(app)
        .get("/employees?department=QA")
        .set("Authorization", "Bearer " + USER_TOKEN);
    
    assert.equal(response.statusCode, 200);
    assert.ok(Array.isArray(response.body));
});

test("create employee without required fields returns 400", async () => {
    const response = await supertest(app)
        .post("/employees")
        .set("Authorization", "Bearer " + ADMIN_TOKEN)
        .send({});
    
    assert.equal(response.statusCode, 400);
});