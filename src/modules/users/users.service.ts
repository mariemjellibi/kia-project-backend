import { Injectable } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { users, NewUser } from '../../db';
import { eq } from 'drizzle-orm';

@Injectable()
export class UsersService {
  constructor(private drizzle: DrizzleService) {}

  async findByPhone(phone: string) {
    const result = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.phone, phone))
      .limit(1);
    return result[0] || null;
  }

  async findById(id: string) {
    const result = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return result[0] || null;
  }

  async create(data: Pick<NewUser, 'phone'> & Partial<NewUser>) {
    const [user] = await this.drizzle.db
      .insert(users)
      .values({
        phone: data.phone,
        email: data.email || null,
        fullName: data.fullName || null,
        isActive: true,
      })
      .returning();
    return user;
  }
}
