import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UsersService } from '../../services/users/app.service';
import { UserPayloadDto } from '../../dto/user-payload.dto';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Lista todos os usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios retornada com sucesso.' })
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @ApiOperation({ summary: 'Busca um usuario pelo ID' })
  @ApiBody({
    type: UserPayloadDto,
    description: 'Payload JSON enviado ao user-service para buscar um usuario.',
    examples: {
      buscaPorId: {
        summary: 'Busca por ID',
        value: {
          id: 1,
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Usuario encontrado e retornado com sucesso.' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @ApiOperation({ summary: 'Cria um novo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario criado com sucesso.' })
  @Post()
  create(@Body() user: UserPayloadDto) {
    return this.usersService.create(user);
  }

  @ApiOperation({ summary: 'Atualiza um usuario existente' })
  @ApiResponse({ status: 200, description: 'Usuario atualizado com sucesso.' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() user: UserPayloadDto) {
    return this.usersService.update(id, user);
  }

  @ApiOperation({ summary: 'Remove um usuario existente' })
  @ApiParam({ name: 'id', example: 1, description: 'Identificador numerico do usuario.' })
  @ApiResponse({ status: 200, description: 'Usuario removido com sucesso.' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
