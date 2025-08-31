import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RolesService } from '../roles/roles.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private rolesService: RolesService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findByUsername(username);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(userData: { username: string; email: string; password: string }) {
    // Проверяем, не существует ли уже пользователь
    const existingUser = await this.usersService.findByUsername(userData.username);
    if (existingUser) {
      throw new UnauthorizedException('Username already exists');
    }

    // Хешируем пароль
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Получаем или создаем роль "user"
    const userRole = await this.rolesService.findOrCreate('user');

    // Создаем пользователя с ролью "user"
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
    });

    // Добавляем роль пользователю
    user.roles = [userRole];
    return this.usersService.save(user);
  }
}
