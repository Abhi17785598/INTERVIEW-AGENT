import { ApiProperty } from '@nestjs/swagger';
import { UserResponseEntity } from './user-response.entity';
import { TokenPairEntity } from './token-pair.entity';

export class AuthResponseEntity extends TokenPairEntity {
  @ApiProperty({ type: UserResponseEntity })
  user!: UserResponseEntity;
}
