import Account from "../model/dto-types/Account.ts";
import LoginData from "../model/dto-types/LoginData.ts";
import LoginResponse from "../model/dto-types/LoginResponse.ts";
import { LoginError } from "../model/error-types/employee-error.ts";
import JwtUtil from "../security/JwtUtil.ts";
import AccountingService from "./AccountingService.ts";
import { compareSync } from "bcrypt-ts";
class AccountingServiceMap implements AccountingService {
  private _accounts: Map<string, Account> = new Map();
  constructor() {
    this._accounts.set("user@tel-ran.com", {
      username: "user@tel-ran.com",
      role: "USER",
      password: "$2b$10$S5QDUqba1150KR8S55TuDurwbSWSR/z4RVW0xSR06xVbHJsoFuzV.",
    });
    this._accounts.set("admin@tel-ran.com", {
      username: "admin@tel-ran.com",
      role: "ADMIN",
      password: "$2b$10$h2MEyAukUMqd6XlC45INQetngEsVbaB/L9y0kmpY9QA3CHUcKmqiu",
    });
  }
  login(loginData: LoginData): LoginResponse {
    const account: Account = this._accounts.get(loginData.email);

    if (!account || !compareSync(loginData.password, account.password)) {
      throw new LoginError();
    }
    return {
      accessToken: JwtUtil.getJWT(account),
      user: {
        email: account.username,
        id: account.role
      }
    };
  }
}
const accountingService = new AccountingServiceMap();
export default accountingService;
