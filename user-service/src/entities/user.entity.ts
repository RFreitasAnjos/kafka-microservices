import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'users' })
export class User {
   @PrimaryGeneratedColumn()
   id: number;

   @Column({ type: 'varchar', length: 120 })
   name: string;

   @Column({ type: 'varchar', length: 160, unique: true })
   email: string;
}