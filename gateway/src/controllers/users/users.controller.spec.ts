import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from '../../services/users/app.service';

describe('UsersController', () => {
  let usersController: UsersController;
  let usersService: {
    findAll: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  const userPayload = {
    name: 'Rafael Freitas',
    email: 'rafael@example.com',
  };

  beforeEach(async () => {
    usersService = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
      ],
    }).compile();

    usersController = app.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(usersController).toBeDefined();
  });

  it('should delegate findAll to UsersService', async () => {
    usersService.findAll.mockResolvedValue([{ id: 1, ...userPayload }]);

    await usersController.findAll();

    expect(usersService.findAll).toHaveBeenCalledTimes(1);
  });

  it('should delegate findOne to UsersService', async () => {
    usersService.findOne.mockResolvedValue({ id: 1, ...userPayload });

    await usersController.findOne(1);

    expect(usersService.findOne).toHaveBeenCalledWith(1);
  });

  it('should delegate create to UsersService', async () => {
    usersService.create.mockResolvedValue({ id: 1, ...userPayload });

    await usersController.create(userPayload);

    expect(usersService.create).toHaveBeenCalledWith(userPayload);
  });

  it('should delegate update to UsersService', async () => {
    usersService.update.mockResolvedValue({ id: 1, ...userPayload });

    await usersController.update(1, userPayload);

    expect(usersService.update).toHaveBeenCalledWith(1, userPayload);
  });

  it('should delegate remove to UsersService', async () => {
    usersService.remove.mockResolvedValue({ message: 'Usuario removido com sucesso' });

    await usersController.remove(1);

    expect(usersService.remove).toHaveBeenCalledWith(1);
  });
});
