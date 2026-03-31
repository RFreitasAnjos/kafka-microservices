import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { DeleteResult, FindOneOptions, Repository } from 'typeorm';

@Injectable()
export class UserRepository {
    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
    ) {}

    find(): Promise<User[]> {
        return this.repository.find();
    }

    findOne(options: FindOneOptions<User>): Promise<User | null> {
        return this.repository.findOne(options);
    }

    save(user: Partial<User>): Promise<User> {
        return this.repository.save(user);
    }

    delete(id: number): Promise<DeleteResult> {
        return this.repository.delete(id);
    }
}